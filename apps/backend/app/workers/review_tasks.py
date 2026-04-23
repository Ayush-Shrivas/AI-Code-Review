import asyncio

from app.ai.review_engine import ReviewEngine
from app.data.database import SessionLocal
from app.integrations.analyzers.static_analysis import StaticAnalysisIntegration
from app.integrations.github.client import GitHubIntegrationClient
from app.services.github_service import GitHubService
from app.services.review_processor import ReviewProcessor
from app.workers.queue import celery_app


@celery_app.task(name="app.workers.review_tasks.process_review_job")
def process_review_job(job_id: str) -> None:
    asyncio.run(_run_review(job_id))


async def _run_review(job_id: str) -> None:
    async with SessionLocal() as session:
        github_service = GitHubService(session=session, github_client=GitHubIntegrationClient())
        processor = ReviewProcessor(
            session=session,
            review_engine=ReviewEngine(),
            static_analysis=StaticAnalysisIntegration(),
            github_service=github_service,
        )
        await processor.process(job_id)
