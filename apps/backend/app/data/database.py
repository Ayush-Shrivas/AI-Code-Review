from sqlalchemy.ext.asyncio import AsyncEngine, AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase

from app.core.config import get_settings


settings = get_settings()


class Base(DeclarativeBase):
    pass


engine: AsyncEngine = create_async_engine(
    settings.database_url,
    echo=False,
    pool_pre_ping=True,
    pool_recycle=3600,
)
SessionLocal = async_sessionmaker(bind=engine, expire_on_commit=False, class_=AsyncSession)


async def get_db_session() -> AsyncSession:
    async with SessionLocal() as session:
        yield session


async def initialize_database() -> None:
    async with engine.begin() as connection:
        from app.data.models import review_job, review_issue, review_submission, tracked_repository  # noqa: F401

        await connection.run_sync(Base.metadata.create_all)


async def close_database() -> None:
    await engine.dispose()
