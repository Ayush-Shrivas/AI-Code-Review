from fastapi import APIRouter
from app.schemas.review import ReviewRequest
from app.services.review_service import review_code

router = APIRouter()

@router.post("/")
async def create_review(payload: ReviewRequest):
    result = await review_code(payload.code)
    return {"review": result}