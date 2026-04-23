from fastapi import APIRouter

from app.api.routes.github import router as github_router
from app.api.routes.health import router as health_router
from app.api.routes.repositories import router as repositories_router
from app.api.routes.reviews import router as reviews_router


api_router = APIRouter()
api_router.include_router(health_router, prefix="/health", tags=["health"])
api_router.include_router(reviews_router, prefix="/reviews", tags=["reviews"])
api_router.include_router(repositories_router, prefix="/repositories", tags=["repositories"])
api_router.include_router(github_router, prefix="/github", tags=["github"])
