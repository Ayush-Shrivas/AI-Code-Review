from celery import Celery

from app.core.config import get_settings


settings = get_settings()

celery_app = Celery(
    "ai_code_review",
    broker=settings.redis_url,
    backend=settings.redis_url,
)
celery_app.conf.task_routes = {
    "app.workers.review_tasks.process_review_job": {"queue": "reviews"},
}


def enqueue_review_job(job_id: str) -> None:
    celery_app.send_task("app.workers.review_tasks.process_review_job", args=[job_id])
