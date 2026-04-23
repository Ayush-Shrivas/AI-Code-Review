import type {
  RepositoryRegistrationRequest,
  RepositoryRegistrationResponse,
  ReviewJob,
  ReviewJobCreatedResponse,
  ReviewSubmissionRequest
} from "@aicodereview/shared";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api/v1";

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    },
    cache: "no-store"
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(body || `Request failed with status ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export function fetchReviews(): Promise<ReviewJob[]> {
  return apiRequest<ReviewJob[]>("/reviews");
}

export function fetchReview(jobId: string): Promise<ReviewJob> {
  return apiRequest<ReviewJob>(`/reviews/${jobId}`);
}

export function submitReview(payload: ReviewSubmissionRequest): Promise<ReviewJobCreatedResponse> {
  return apiRequest<ReviewJobCreatedResponse>("/reviews", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function registerRepository(
  payload: RepositoryRegistrationRequest
): Promise<RepositoryRegistrationResponse> {
  return apiRequest<RepositoryRegistrationResponse>("/repositories", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}
