from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.data.models.tracked_repository import TrackedRepository


class TrackedRepositoryRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def create(self, repository: TrackedRepository) -> TrackedRepository:
        self.session.add(repository)
        await self.session.flush()
        return repository

    async def get_by_owner_and_name(self, owner: str, name: str) -> TrackedRepository | None:
        statement = select(TrackedRepository).where(
            TrackedRepository.owner == owner,
            TrackedRepository.name == name,
        )
        result = await self.session.execute(statement)
        return result.scalar_one_or_none()
