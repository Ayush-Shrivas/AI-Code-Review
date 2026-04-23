from datetime import datetime, timezone
from typing import Any

import httpx

from app.core.config import get_settings
from app.core.exceptions import IntegrationError


settings = get_settings()


class GitHubIntegrationClient:
    def __init__(self) -> None:
        self.base_url = settings.github_api_url.rstrip("/")

    async def create_installation_token(self, installation_id: str, jwt_token: str) -> dict[str, Any]:
        url = f"{self.base_url}/app/installations/{installation_id}/access_tokens"
        headers = self._headers(token=jwt_token, content_type="application/vnd.github+json")
        async with httpx.AsyncClient(timeout=20) as client:
            response = await client.post(url, headers=headers)
        return self._ensure_success(response)

    async def get_pull_request_files(
        self,
        owner: str,
        repo: str,
        pull_request_number: int,
        token: str,
    ) -> list[dict[str, Any]]:
        url = f"{self.base_url}/repos/{owner}/{repo}/pulls/{pull_request_number}/files"
        headers = self._headers(token=token, content_type="application/vnd.github+json")
        async with httpx.AsyncClient(timeout=20) as client:
            response = await client.get(url, headers=headers)
        return self._ensure_success(response)

    async def create_pull_request_comment(
        self,
        owner: str,
        repo: str,
        pull_request_number: int,
        token: str,
        body: str,
    ) -> dict[str, Any]:
        url = f"{self.base_url}/repos/{owner}/{repo}/issues/{pull_request_number}/comments"
        headers = self._headers(token=token, content_type="application/vnd.github+json")
        payload = {"body": body}
        async with httpx.AsyncClient(timeout=20) as client:
            response = await client.post(url, headers=headers, json=payload)
        return self._ensure_success(response)

    def utcnow(self) -> datetime:
        return datetime.now(tz=timezone.utc)

    def _headers(self, token: str, content_type: str) -> dict[str, str]:
        return {
            "Authorization": f"Bearer {token}",
            "Accept": content_type,
            "X-GitHub-Api-Version": "2022-11-28",
        }

    def _ensure_success(self, response: httpx.Response) -> Any:
        if response.status_code >= 400:
            raise IntegrationError(f"GitHub API error: {response.status_code} {response.text}")
        return response.json()
