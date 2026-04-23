from datetime import datetime
from enum import Enum
from uuid import uuid4

from sqlalchemy import JSON, DateTime, Enum as SqlEnum, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.data.database import Base


class ReviewJobStatus(str, Enum):
    QUEUED = "queued"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


class ReviewJob(Base):
    __tablename__ = "review_jobs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid4()))
    submission_id: Mapped[str] = mapped_column(ForeignKey("review_submissions.id", ondelete="CASCADE"), nullable=False)
    status: Mapped[ReviewJobStatus] = mapped_column(SqlEnum(ReviewJobStatus), default=ReviewJobStatus.QUEUED, nullable=False)
    summary: Mapped[str | None] = mapped_column(Text, nullable=True)
    static_analysis_results: Mapped[dict] = mapped_column(JSON, default=dict, nullable=False)
    provider_response: Mapped[dict] = mapped_column(JSON, default=dict, nullable=False)
    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    github_comment_id: Mapped[str | None] = mapped_column(String(100), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    submission = relationship("ReviewSubmission", back_populates="review_jobs")
    issues = relationship("ReviewIssue", back_populates="job", cascade="all, delete-orphan")
