from sqlalchemy.ext.asyncio import AsyncSession

from app.ai.review_engine import ReviewEngine
from app.core.logging import get_logger
from app.data.models.review_issue import IssueSeverity, IssueType, ReviewIssue
from app.data.models.review_job import ReviewJobStatus
from app.data.repositories.review_repository import ReviewRepository
from app.integrations.analyzers.static_analysis import StaticAnalysisIntegration
from app.services.github_service import GitHubService


logger = get_logger(__name__)


class ReviewProcessor:
    def __init__(
        self,
        session: AsyncSession,
        review_engine: ReviewEngine,
        static_analysis: StaticAnalysisIntegration,
        github_service: GitHubService,
    ) -> None:
        self.session = session
        self.review_repository = ReviewRepository(session)
        self.review_engine = review_engine
        self.static_analysis = static_analysis
        self.github_service = github_service

    async def process(self, job_id: str) -> None:
        job = await self.review_repository.get_job(job_id)
        if job is None:
            logger.warning("review_job_not_found", extra={"job_id": job_id})
            return

        await self.review_repository.update_job_status(job, ReviewJobStatus.PROCESSING)
        await self.session.commit()

        try:
            static_results = await self.static_analysis.run(
                language=job.submission.language,
                code=job.submission.code,
            )
            ai_review = await self.review_engine.generate_review(
                title=job.submission.title,
                language=job.submission.language,
                code=job.submission.code,
                static_analysis_results=static_results,
                metadata=job.submission.submission_metadata,
            )

            issues = [
                ReviewIssue(
                    job_id=job.id,
                    type=IssueType(issue.type),
                    severity=IssueSeverity(issue.severity),
                    category=issue.category,
                    description=issue.description,
                    suggestion=issue.suggestion,
                    file_path=issue.file_path,
                    line_number=issue.line_number,
                )
                for issue in ai_review.issues
            ]
            await self.review_repository.add_issues(issues)
            await self.review_repository.update_job_status(
                job=job,
                status=ReviewJobStatus.COMPLETED,
                summary=ai_review.summary,
                static_analysis_results=static_results,
                provider_response=ai_review.model_dump(mode="json"),
            )
            await self.session.commit()

            if job.submission.source.value == "github_pr":
                github_comment_id = await self.github_service.publish_review(job, ai_review)
                await self.review_repository.update_job_status(
                    job=job,
                    status=ReviewJobStatus.COMPLETED,
                    github_comment_id=github_comment_id,
                )
                await self.session.commit()
        except Exception as exc:  # pragma: no cover - defensive production path
            logger.exception("review_processing_failed", extra={"job_id": job.id})
            await self.review_repository.update_job_status(
                job=job,
                status=ReviewJobStatus.FAILED,
                error_message=str(exc),
            )
            await self.session.commit()
            raise
