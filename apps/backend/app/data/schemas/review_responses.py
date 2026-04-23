from datetime import datetime

from pydantic import BaseModel


class ReviewIssueResponse(BaseModel):
    id: str
    type: str
    severity: str
    category: str | None
    description: str
    suggestion: str
    file_path: str | None
    line_number: int | None


class ReviewSubmissionResponse(BaseModel):
    id: str
    source: str
    language: str
    title: str
    repository_url: str | None
    pull_request_number: int | None
    created_at: datetime


class ReviewJobResponse(BaseModel):
    id: str
    status: str
    summary: str | None
    error_message: str | None
    static_analysis_results: dict
    provider_response: dict
    github_comment_id: str | None
    created_at: datetime
    updated_at: datetime
    submission: ReviewSubmissionResponse
    issues: list[ReviewIssueResponse]


class ReviewJobCreatedResponse(BaseModel):
    job_id: str
    status: str


class RepositoryRegistrationResponse(BaseModel):
    id: str
    owner: str
    name: str
    installation_id: str
    default_branch: str
