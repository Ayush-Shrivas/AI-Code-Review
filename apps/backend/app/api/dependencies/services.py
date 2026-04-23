from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.ai.review_engine import ReviewEngine
from app.data.database import get_db_session
from app.integrations.analyzers.static_analysis import StaticAnalysisIntegration
from app.integrations.github.client import GitHubIntegrationClient
from app.services.github_service import GitHubService
from app.services.review_service import ReviewService


def get_review_service(session: AsyncSession = Depends(get_db_session)) -> ReviewService:
    review_engine = ReviewEngine()
    static_analysis = StaticAnalysisIntegration()
    github_client = GitHubIntegrationClient()
    github_service = GitHubService(session=session, github_client=github_client)
    return ReviewService(
        session=session,
        review_engine=review_engine,
        static_analysis=static_analysis,
        github_service=github_service,
    )
