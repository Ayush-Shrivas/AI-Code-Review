from datetime import datetime
from enum import Enum
from uuid import uuid4

from sqlalchemy import JSON, DateTime, Enum as SqlEnum, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.data.database import Base


class SubmissionSource(str, Enum):
    DIRECT = "direct"
    GITHUB_PR = "github_pr"


class ReviewSubmission(Base):
    __tablename__ = "review_submissions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid4()))
    source: Mapped[SubmissionSource] = mapped_column(SqlEnum(SubmissionSource), nullable=False)
    language: Mapped[str] = mapped_column(String(50), nullable=False)
    repository_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    pull_request_number: Mapped[int | None] = mapped_column(nullable=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    code: Mapped[str] = mapped_column(Text, nullable=False)
    submission_metadata: Mapped[dict] = mapped_column("metadata", JSON, default=dict, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow, nullable=False)

    review_jobs = relationship("ReviewJob", back_populates="submission", cascade="all, delete-orphan")
