from typing import Literal

from pydantic import BaseModel, Field, HttpUrl


class ReviewSubmissionRequest(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    language: str = Field(min_length=2, max_length=50)
    code: str = Field(min_length=1)
    source: Literal["direct", "github_pr"] = "direct"
    repository_url: HttpUrl | None = None
    pull_request_number: int | None = Field(default=None, ge=1)
    metadata: dict = Field(default_factory=dict)


class RepositoryRegistrationRequest(BaseModel):
    owner: str = Field(min_length=1, max_length=120)
    name: str = Field(min_length=1, max_length=120)
    installation_id: str = Field(min_length=1, max_length=120)
    default_branch: str = Field(default="main", min_length=1, max_length=120)
