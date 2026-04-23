from typing import Protocol

from app.ai.schemas.review_output import ReviewOutput


class AIProvider(Protocol):
    async def generate_structured_review(self, system_prompt: str, user_prompt: str) -> ReviewOutput:
        ...
