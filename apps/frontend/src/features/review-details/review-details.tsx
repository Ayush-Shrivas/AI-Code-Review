import { BotMessageSquare, ScanSearch, ShieldAlert, Sparkles } from "lucide-react";
import type { ReviewJob } from "@aicodereview/shared";

import { Badge } from "@/components/ui/badge";
import { Panel } from "@/components/ui/panel";
import { formatDate } from "@/lib/utils";


function severityTone(severity: string): "high" | "medium" | "low" {
  if (severity === "high") {
    return "high";
  }
  if (severity === "medium") {
    return "medium";
  }
  return "low";
}


export function ReviewDetails({ review }: { review: ReviewJob }) {
  return (
    <div className="grid gap-6 xl:grid-cols-[0.78fr,1.22fr]">
      <div className="grid gap-6">
        <Panel className="overflow-hidden bg-noir text-white">
          <div className="space-y-5">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-white/45">Review briefing</p>
              <h2 className="mt-2 font-display text-4xl leading-tight">{review.submission.title}</h2>
            </div>
            <p className="text-sm leading-7 text-slate-200">
              {review.summary ?? "This review has not produced a summary yet."}
            </p>
            <div className="flex flex-wrap gap-2">
              <Badge tone={severityTone(review.issues[0]?.severity ?? "low")}>{review.status}</Badge>
              <Badge>{review.submission.language}</Badge>
              <Badge>{review.submission.source}</Badge>
            </div>
          </div>
        </Panel>
        <Panel className="overflow-hidden">
          <div className="space-y-5">
            <p className="section-kicker">Run telemetry</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Detail label="Submitted" value={formatDate(review.created_at)} />
              <Detail label="Issue count" value={String(review.issues.length)} />
              <Detail label="GitHub Comment" value={review.github_comment_id ?? "Not published"} />
              <Detail label="Updated" value={formatDate(review.updated_at)} />
            </div>
          </div>
        </Panel>
        <Panel className="overflow-hidden">
          <div className="space-y-4">
            <p className="section-kicker">Execution path</p>
            <ProcessItem icon={ScanSearch} label="Static analysis" body="Raw analyzer payload stored alongside the review job for auditability and UI inspection." />
            <ProcessItem icon={BotMessageSquare} label="AI synthesis" body="Structured review output normalized into severity, category, description, and suggestion." />
            <ProcessItem icon={Sparkles} label="Issue rendering" body="Findings are stored as first-class issue records and surfaced through the API and frontend." />
          </div>
        </Panel>
      </div>
      <div className="grid gap-6">
        <Panel className="overflow-hidden">
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="section-kicker">Structured findings</p>
                <h2 className="mt-2 font-display text-4xl text-white">Issues</h2>
              </div>
              <div className="rounded-full border border-slate-700 bg-slate-900/70 px-4 py-2 text-sm text-slate-300">
                {review.issues.length} findings
              </div>
            </div>
            <div className="grid gap-4">
              {review.issues.length === 0 ? (
                <div className="rounded-[28px] border border-dashed border-slate-700 p-8 text-sm leading-7 text-slate-300">
                  No material issues were recorded for this review.
                </div>
              ) : (
                review.issues.map((issue, index) => (
                  <article key={issue.id} className="rounded-[30px] border border-slate-700 bg-[linear-gradient(180deg,rgba(15,23,42,0.82),rgba(8,15,27,0.94))] p-5 transition hover:shadow-lg">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <Badge tone={severityTone(issue.severity)}>{issue.severity}</Badge>
                        <Badge>{issue.type}</Badge>
                        {issue.category ? <Badge>{issue.category}</Badge> : null}
                      </div>
                      <span className="rounded-full bg-slate-900/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-300">
                        finding {index + 1}
                      </span>
                    </div>
                    <p className="mt-5 text-xl font-semibold leading-8 text-white">{issue.description}</p>
                    <div className="mt-4 rounded-[24px] bg-slate-950 px-4 py-4 text-sm leading-7 text-slate-100">
                      {issue.suggestion}
                    </div>
                    {(issue.file_path || issue.line_number) && (
                      <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/70 px-3 py-2 text-xs uppercase tracking-[0.16em] text-slate-300">
                        <ShieldAlert className="h-3.5 w-3.5" />
                        {issue.file_path ?? "unknown file"}
                        {issue.line_number ? `:${issue.line_number}` : ""}
                      </div>
                    )}
                  </article>
                ))
              )}
            </div>
          </div>
        </Panel>
        <Panel className="overflow-hidden">
          <div className="space-y-4">
            <p className="section-kicker">Analyzer payload</p>
            <pre className="max-h-[420px] overflow-auto rounded-[24px] bg-slate-950 p-5 text-xs leading-6 text-slate-100">
              {JSON.stringify(review.static_analysis_results, null, 2)}
            </pre>
          </div>
        </Panel>
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[22px] border border-slate-700 bg-slate-900/70 px-4 py-4">
      <p className="text-xs uppercase tracking-[0.18em] text-slate-400">{label}</p>
      <p className="mt-2 text-base font-semibold leading-7 text-white">{value}</p>
    </div>
  );
}

function ProcessItem({
  icon: Icon,
  label,
  body
}: {
  icon: typeof ScanSearch;
  label: string;
  body: string;
}) {
  return (
    <div className="flex gap-4 rounded-[24px] border border-slate-700 bg-slate-900/70 p-4">
      <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ember/10 text-ember">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-sm font-semibold text-white">{label}</p>
        <p className="mt-2 text-sm leading-7 text-slate-300">{body}</p>
      </div>
    </div>
  );
}
