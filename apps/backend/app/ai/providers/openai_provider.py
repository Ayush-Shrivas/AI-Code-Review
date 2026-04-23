from openai import AsyncOpenAI

from app.ai.schemas.review_output import ReviewOutput
from app.core.config import get_settings


settings = get_settings()


class OpenAIProvider:
    def __init__(self) -> None:
        self.client = AsyncOpenAI(api_key=settings.openai_api_key)

    async def generate_structured_review(self, system_prompt: str, user_prompt: str) -> ReviewOutput:
        response = await self.client.responses.parse(
            model=settings.openai_model,
            input=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            text_format=ReviewOutput,
        )
        return response.output_parsed
