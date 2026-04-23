from fastapi import APIRouter, Depends, Header, HTTPException, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.data.database import get_db_session
from app.integrations.github.webhooks import verify_webhook_signature
from app.services.github_service import GitHubService
from app.integrations.github.client import GitHubIntegrationClient


router = APIRouter()


@router.post("/webhook", status_code=status.HTTP_202_ACCEPTED)
async def github_webhook(
    request: Request,
    session: AsyncSession = Depends(get_db_session),
    x_github_event: str = Header(default=""),
    x_hub_signature_256: str = Header(default=""),
) -> dict[str, str]:
    body = await request.body()
    if not verify_webhook_signature(body=body, signature=x_hub_signature_256):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid webhook signature")

    payload = await request.json()
    github_service = GitHubService(session=session, github_client=GitHubIntegrationClient())
    await github_service.handle_webhook_event(event=x_github_event, payload=payload)
    return {"status": "accepted"}
