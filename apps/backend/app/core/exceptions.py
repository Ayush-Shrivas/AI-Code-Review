class ReviewPlatformError(Exception):
    """Base exception for domain-aware failures."""


class IntegrationError(ReviewPlatformError):
    """Raised when an external service call fails."""


class ValidationError(ReviewPlatformError):
    """Raised when a request cannot be processed safely."""
