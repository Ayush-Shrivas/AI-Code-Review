from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = Field(default="AI Code Review API", alias="APP_NAME")
    api_v1_prefix: str = Field(default="/api/v1", alias="API_V1_PREFIX")
    environment: str = Field(default="development", alias="ENVIRONMENT")
    log_level: str = Field(default="INFO", alias="LOG_LEVEL")
    database_url: str = Field(alias="DATABASE_URL")
    redis_url: str = Field(alias="REDIS_URL")
    openai_api_key: str = Field(default="", alias="OPENAI_API_KEY")
    openai_model: str = Field(default="gpt-4.1-mini", alias="OPENAI_MODEL")
    github_app_id: str = Field(default="", alias="GITHUB_APP_ID")
    github_app_private_key: str = Field(default="", alias="GITHUB_APP_PRIVATE_KEY")
    github_webhook_secret: str = Field(default="", alias="GITHUB_WEBHOOK_SECRET")
    github_api_url: str = Field(default="https://api.github.com", alias="GITHUB_API_URL")
    allowed_origins: str | list[str] = Field(default="http://localhost:3000", alias="ALLOWED_ORIGINS")
    static_analysis_timeout_seconds: int = Field(default=60, alias="STATIC_ANALYSIS_TIMEOUT_SECONDS")
    max_code_input_characters: int = Field(default=30000, alias="MAX_CODE_INPUT_CHARACTERS")
    review_callback_base_url: str = Field(default="http://backend:8000", alias="REVIEW_CALLBACK_BASE_URL")

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    @property
    def allowed_origins_list(self) -> list[str]:
        if isinstance(self.allowed_origins, list):
            return self.allowed_origins
        return [origin.strip() for origin in str(self.allowed_origins).split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
