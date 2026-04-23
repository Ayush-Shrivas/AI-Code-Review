import { notFound } from "next/navigation";

import { ReviewDetails } from "@/features/review-details/review-details";
import { fetchReview } from "@/lib/api";


export default async function ReviewPage({
  params
}: {
  params: Promise<{ reviewId: string }>;
}) {
  const { reviewId } = await params;
  const review = await fetchReview(reviewId).catch(() => null);

  if (!review) {
    notFound();
  }

  return <ReviewDetails review={review} />;
}
