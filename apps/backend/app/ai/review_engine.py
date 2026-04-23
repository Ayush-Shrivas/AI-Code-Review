from app.ai.prompts.review_prompt import SYSTEM_REVIEW_PROMPT, build_review_user_prompt
from app.ai.providers.openai_provider import OpenAIProvider
from app.ai.schemas.review_output import ReviewOutput


class ReviewEngine:
    def __init__(self, provider: OpenAIProvider | None = None) -> None:
        self.provider = provider or OpenAIProvider()

    async def generate_review(
        self,
        title: str,
        language: str,
        code: str,
        static_analysis_results: dict,
        metadata: dict,
    ) -> ReviewOutput:
        user_prompt = build_review_user_prompt(
            title=title,
            language=language,
            code=code,
            static_analysis_results=static_analysis_results,
            metadata=metadata,
        )
        return await self.provider.generate_structured_review(
            system_prompt=SYSTEM_REVIEW_PROMPT,
            user_prompt=user_prompt,
        )
