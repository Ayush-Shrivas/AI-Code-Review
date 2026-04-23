from sqlalchemy.ext.asyncio import AsyncSession

from app.ai.review_engine import ReviewEngine
from app.core.config import get_settings
from app.core.exceptions import ValidationError
from app.core.logging import get_logger
from app.data.models.review_job import ReviewJob, ReviewJobStatus
from app.data.models.review_submission import ReviewSubmission, SubmissionSource
from app.data.repositories.review_repository import ReviewRepository
from app.data.schemas.review_requests import ReviewSubmissionRequest
from app.data.schemas.review_responses import (
    ReviewIssueResponse,
    ReviewJobCreatedResponse,
    ReviewJobResponse,
    ReviewSubmissionResponse,
)
from app.integrations.analyzers.static_analysis import StaticAnalysisIntegration
from app.services.github_service import GitHubService
from app.workers.queue import enqueue_review_job


logger = get_logger(__name__)
settings = get_settings()


class ReviewService:
    def __init__(
        self,
        session: AsyncSession,
        review_engine: ReviewEngine,
        static_analysis: StaticAnalysisIntegration,
        github_service: GitHubService,
    ) -> None:
        self.session = session
        self.repository = ReviewRepository(session)
        self.review_engine = review_engine
        self.static_analysis = static_analysis
        self.github_service = github_service

    async def submit_review(self, payload: ReviewSubmissionRequest) -> ReviewJobCreatedResponse:
        if len(payload.code) > settings.max_code_input_characters:
            raise ValidationError("Submitted code exceeds the configured size limit")

        submission = ReviewSubmission(
            source=SubmissionSource(payload.source),
            title=payload.title,
            language=payload.language,
            code=payload.code,
            repository_url=str(payload.repository_url) if payload.repository_url else None,
            pull_request_number=payload.pull_request_number,
            submission_metadata=payload.metadata,
        )
        job = ReviewJob(status=ReviewJobStatus.QUEUED, submission=submission)
        await self.repository.create_submission(submission)
        await self.repository.create_job(job)
        await self.session.commit()

        enqueue_review_job(job.id)
        logger.info("review_job_enqueued", extra={"job_id": job.id, "source": submission.source.value})
        return ReviewJobCreatedResponse(job_id=job.id, status=job.status.value)

    async def list_reviews(self) -> list[ReviewJobResponse]:
        jobs = await self.repository.list_jobs()
        return [self._to_response(job) for job in jobs]

    async def get_review(self, job_id: str) -> ReviewJobResponse | None:
        job = await self.repository.get_job(job_id)
        if job is None:
            return None
        return self._to_response(job)

    def _to_response(self, job: ReviewJob) -> ReviewJobResponse:
        return ReviewJobResponse(
            id=job.id,
            status=job.status.value,
            summary=job.summary,
            error_message=job.error_message,
            static_analysis_results=job.static_analysis_results,
            provider_response=job.provider_response,
            github_comment_id=job.github_comment_id,
            created_at=job.created_at,
            updated_at=job.updated_at,
            submission=ReviewSubmissionResponse(
                id=job.submission.id,
                source=job.submission.source.value,
                language=job.submission.language,
                title=job.submission.title,
                repository_url=job.submission.repository_url,
                pull_request_number=job.submission.pull_request_number,
                created_at=job.submission.created_at,
            ),
            issues=[
                ReviewIssueResponse(
                    id=issue.id,
                    type=issue.type.value,
                    severity=issue.severity.value,
                    category=issue.category,
                    description=issue.description,
                    suggestion=issue.suggestion,
                    file_path=issue.file_path,
                    line_number=issue.line_number,
                )
                for issue in job.issues
            ],
        )
