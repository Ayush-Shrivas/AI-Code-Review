from fastapi import APIRouter, Depends, HTTPException, status

from app.api.dependencies.services import get_review_service
from app.data.schemas.review_requests import ReviewSubmissionRequest
from app.data.schemas.review_responses import ReviewJobCreatedResponse, ReviewJobResponse
from app.services.review_service import ReviewService


router = APIRouter()


@router.post("", response_model=ReviewJobCreatedResponse, status_code=status.HTTP_202_ACCEPTED)
async def submit_review(
    payload: ReviewSubmissionRequest,
    review_service: ReviewService = Depends(get_review_service),
) -> ReviewJobCreatedResponse:
    return await review_service.submit_review(payload)


@router.get("", response_model=list[ReviewJobResponse])
async def list_reviews(
    review_service: ReviewService = Depends(get_review_service),
) -> list[ReviewJobResponse]:
    return await review_service.list_reviews()


@router.get("/{job_id}", response_model=ReviewJobResponse)
async def get_review(
    job_id: str,
    review_service: ReviewService = Depends(get_review_service),
) -> ReviewJobResponse:
    review = await review_service.get_review(job_id)
    if review is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Review job not found")
    return review
