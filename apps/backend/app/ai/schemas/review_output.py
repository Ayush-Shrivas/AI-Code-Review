from typing import Literal

from pydantic import BaseModel, Field


IssueType = Literal["bug", "security", "performance", "style"]
IssueSeverity = Literal["low", "medium", "high"]


class ReviewIssuePayload(BaseModel):
    type: IssueType
    severity: IssueSeverity
    category: str | None = None
    description: str = Field(min_length=3)
    suggestion: str = Field(min_length=3)
    file_path: str | None = None
    line_number: int | None = None


class ReviewOutput(BaseModel):
    summary: str = Field(min_length=3)
    issues: list[ReviewIssuePayload] = Field(default_factory=list)
