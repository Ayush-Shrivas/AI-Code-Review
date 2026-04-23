import { DashboardOverview } from "@/features/dashboard/dashboard-overview";
import { ReviewList } from "@/features/review-list/review-list";
import { fetchReviews } from "@/lib/api";


export default async function HomePage() {
  const reviews = await fetchReviews().catch(() => []);

  return (
    <div className="space-y-6">
      <DashboardOverview reviews={reviews} />
      <ReviewList reviews={reviews} />
    </div>
  );
}
