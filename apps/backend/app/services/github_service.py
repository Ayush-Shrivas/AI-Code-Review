import base64
from typing import Any

import jwt
from sqlalchemy.ext.asyncio import AsyncSession

from app.ai.schemas.review_output import ReviewOutput
from app.core.config import get_settings
from app.core.exceptions import IntegrationError
from app.core.logging import get_logger
from app.data.models.review_submission import SubmissionSource
from app.data.models.tracked_repository import TrackedRepository
from app.data.repositories.repository_repository import TrackedRepositoryRepository
from app.data.schemas.review_requests import RepositoryRegistrationRequest
from app.data.schemas.review_responses import RepositoryRegistrationResponse
from app.integrations.github.client import GitHubIntegrationClient
from app.workers.queue import enqueue_review_job


logger = get_logger(__name__)
settings = get_settings()


class GitHubService:
    def __init__(self, session: AsyncSession, github_client: GitHubIntegrationClient) -> None:
        self.session = session
        self.repository = TrackedRepositoryRepository(session)
        self.github_client = github_client

    async def register_repository(
        self,
        payload: RepositoryRegistrationRequest,
    ) -> RepositoryRegistrationResponse:
        existing = await self.repository.get_by_owner_and_name(payload.owner, payload.name)
        if existing is not None:
            return RepositoryRegistrationResponse(
                id=existing.id,
                owner=existing.owner,
                name=existing.name,
                installation_id=existing.installation_id,
                default_branch=existing.default_branch,
            )

        repository = TrackedRepository(
            owner=payload.owner,
            name=payload.name,
            installation_id=payload.installation_id,
            default_branch=payload.default_branch,
        )
        await self.repository.create(repository)
        await self.session.commit()
        return RepositoryRegistrationResponse(
            id=repository.id,
            owner=repository.owner,
            name=repository.name,
            installation_id=repository.installation_id,
            default_branch=repository.default_branch,
        )

    async def handle_webhook_event(self, event: str, payload: dict[str, Any]) -> None:
        if event != "pull_request" or payload.get("action") not in {"opened", "synchronize", "reopened"}:
            logger.info("github_event_ignored", extra={"event": event, "action": payload.get("action")})
            return

        repository_payload = payload["repository"]
        owner = repository_payload["owner"]["login"]
        name = repository_payload["name"]
        tracked_repository = await self.repository.get_by_owner_and_name(owner, name)
        if tracked_repository is None:
            logger.warning("github_repository_not_registered", extra={"owner": owner, "name": name})
            return

        pr_number = payload["pull_request"]["number"]
        installation_token = await self._create_installation_token(tracked_repository.installation_id)
        changed_files = await self.github_client.get_pull_request_files(
            owner=owner,
            repo=name,
            pull_request_number=pr_number,
            token=installation_token,
        )
        combined_patch = "\n\n".join(file["patch"] for file in changed_files if file.get("patch"))
        title = payload["pull_request"]["title"]

        from app.data.models.review_job import ReviewJob, ReviewJobStatus
        from app.data.models.review_submission import ReviewSubmission
        from app.data.repositories.review_repository import ReviewRepository

        review_repository = ReviewRepository(self.session)
        submission = ReviewSubmission(
            source=SubmissionSource.GITHUB_PR,
            language=self._infer_language(changed_files),
            repository_url=repository_payload["html_url"],
            pull_request_number=pr_number,
            title=title,
            code=combined_patch or "No patch content was available for this pull request.",
            submission_metadata={
                "owner": owner,
                "repo": name,
                "installation_id": tracked_repository.installation_id,
            },
        )
        job = ReviewJob(status=ReviewJobStatus.QUEUED, submission=submission)
        await review_repository.create_submission(submission)
        await review_repository.create_job(job)
        await self.session.commit()
        enqueue_review_job(job.id)

    async def publish_review(self, job, review: ReviewOutput) -> str:
        owner = job.submission.submission_metadata["owner"]
        repo = job.submission.submission_metadata["repo"]
        installation_id = job.submission.submission_metadata["installation_id"]
        token = await self._create_installation_token(installation_id)
        body = self._format_pr_comment(review)
        response = await self.github_client.create_pull_request_comment(
            owner=owner,
            repo=repo,
            pull_request_number=job.submission.pull_request_number,
            token=token,
            body=body,
        )
        return str(response["id"])

    async def _create_installation_token(self, installation_id: str) -> str:
        if not settings.github_app_id or not settings.github_app_private_key:
            raise IntegrationError("GitHub App credentials are not configured")

        now = self.github_client.utcnow()
        payload = {
            "iat": int(now.timestamp()) - 60,
            "exp": int(now.timestamp()) + 600,
            "iss": settings.github_app_id,
        }
        private_key = base64.b64decode(settings.github_app_private_key).decode("utf-8")
        jwt_token = jwt.encode(payload, private_key, algorithm="RS256")
        response = await self.github_client.create_installation_token(
            installation_id=installation_id,
            jwt_token=jwt_token,
        )
        return response["token"]

    def _format_pr_comment(self, review: ReviewOutput) -> str:
        lines = ["## AI Code Review", "", review.summary, ""]
        for issue in review.issues:
            lines.extend(
                [
                    f"- **{issue.severity.upper()} {issue.type.upper()}**: {issue.description}",
                    f"  Suggestion: {issue.suggestion}",
                ]
            )
        return "\n".join(lines)

    def _infer_language(self, changed_files: list[dict[str, Any]]) -> str:
        extensions = [file["filename"].split(".")[-1] for file in changed_files if "." in file["filename"]]
        if "py" in extensions:
            return "python"
        if any(extension in {"ts", "tsx", "js", "jsx"} for extension in extensions):
            return "javascript"
        return "text"
