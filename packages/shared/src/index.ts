export type ReviewIssueType = "bug" | "security" | "performance" | "style";
export type ReviewIssueSeverity = "low" | "medium" | "high";
export type ReviewJobStatus = "queued" | "processing" | "completed" | "failed";

export interface ReviewIssue {
  id: string;
  type: ReviewIssueType;
  severity: ReviewIssueSeverity;
  category: string | null;
  description: string;
  suggestion: string;
  file_path: string | null;
  line_number: number | null;
}

export interface ReviewSubmission {
  id: string;
  source: "direct" | "github_pr";
  language: string;
  title: string;
  repository_url: string | null;
  pull_request_number: number | null;
  created_at: string;
}

export interface ReviewJob {
  id: string;
  status: ReviewJobStatus;
  summary: string | null;
  error_message: string | null;
  static_analysis_results: Record<string, unknown>;
  provider_response: Record<string, unknown>;
  github_comment_id: string | null;
  created_at: string;
  updated_at: string;
  submission: ReviewSubmission;
  issues: ReviewIssue[];
}

export interface ReviewSubmissionRequest {
  title: string;
  language: string;
  code: string;
  source: "direct" | "github_pr";
  repository_url?: string | null;
  pull_request_number?: number | null;
  metadata: Record<string, unknown>;
}

export interface ReviewJobCreatedResponse {
  job_id: string;
  status: ReviewJobStatus;
}

export interface RepositoryRegistrationRequest {
  owner: string;
  name: string;
  installation_id: string;
  default_branch: string;
}

export interface RepositoryRegistrationResponse {
  id: string;
  owner: string;
  name: string;
  installation_id: string;
  default_branch: string;
}
