from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.data.database import get_db_session
from app.data.schemas.review_requests import RepositoryRegistrationRequest
from app.data.schemas.review_responses import RepositoryRegistrationResponse
from app.integrations.github.client import GitHubIntegrationClient
from app.services.github_service import GitHubService


router = APIRouter()


@router.post("", response_model=RepositoryRegistrationResponse, status_code=status.HTTP_201_CREATED)
async def register_repository(
    payload: RepositoryRegistrationRequest,
    session: AsyncSession = Depends(get_db_session),
) -> RepositoryRegistrationResponse:
    github_service = GitHubService(session=session, github_client=GitHubIntegrationClient())
    return await github_service.register_repository(payload)
