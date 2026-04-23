from fastapi import APIRouter
from app.api.v1.routes import review, auth, github

api_router = APIRouter()

api_router.include_router(review.router, prefix="/review", tags=["Review"])
api_router.include_router(auth.router, prefix="/auth", tags=["Auth"])
api_router.include_router(github.router, prefix="/github", tags=["GitHub"])