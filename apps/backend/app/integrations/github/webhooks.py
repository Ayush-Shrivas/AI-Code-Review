import hashlib
import hmac

from app.core.config import get_settings


settings = get_settings()


def verify_webhook_signature(body: bytes, signature: str) -> bool:
    if not settings.github_webhook_secret:
        return False
    expected = "sha256=" + hmac.new(
        settings.github_webhook_secret.encode("utf-8"),
        body,
        hashlib.sha256,
    ).hexdigest()
    return hmac.compare_digest(expected, signature)
