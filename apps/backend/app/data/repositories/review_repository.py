from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.data.models.review_issue import ReviewIssue
from app.data.models.review_job import ReviewJob, ReviewJobStatus
from app.data.models.review_submission import ReviewSubmission


class ReviewRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def create_submission(self, submission: ReviewSubmission) -> ReviewSubmission:
        self.session.add(submission)
        await self.session.flush()
        return submission

    async def create_job(self, job: ReviewJob) -> ReviewJob:
        self.session.add(job)
        await self.session.flush()
        return job

    async def add_issues(self, issues: list[ReviewIssue]) -> None:
        self.session.add_all(issues)
        await self.session.flush()

    async def get_job(self, job_id: str) -> ReviewJob | None:
        statement = (
            select(ReviewJob)
            .where(ReviewJob.id == job_id)
            .options(selectinload(ReviewJob.issues), selectinload(ReviewJob.submission))
        )
        result = await self.session.execute(statement)
        return result.scalar_one_or_none()

    async def list_jobs(self, limit: int = 20) -> list[ReviewJob]:
        statement = (
            select(ReviewJob)
            .order_by(ReviewJob.created_at.desc())
            .limit(limit)
            .options(selectinload(ReviewJob.issues), selectinload(ReviewJob.submission))
        )
        result = await self.session.execute(statement)
        return list(result.scalars())

    async def update_job_status(
        self,
        job: ReviewJob,
        status: ReviewJobStatus,
        summary: str | None = None,
        static_analysis_results: dict | None = None,
        provider_response: dict | None = None,
        error_message: str | None = None,
        github_comment_id: str | None = None,
    ) -> ReviewJob:
        job.status = status
        if summary is not None:
            job.summary = summary
        if static_analysis_results is not None:
            job.static_analysis_results = static_analysis_results
        if provider_response is not None:
            job.provider_response = provider_response
        if error_message is not None:
            job.error_message = error_message
        if github_comment_id is not None:
            job.github_comment_id = github_comment_id
        await self.session.flush()
        return job
