import Link from "next/link";
import { ArrowUpRight, Clock3, GitPullRequestArrow, SearchCode } from "lucide-react";

import type { ReviewJob } from "@aicodereview/shared";

import { Badge } from "@/components/ui/badge";
import { Panel } from "@/components/ui/panel";
import { formatDate } from "@/lib/utils";


function toneForSeverity(status: ReviewJob["status"]): "default" | "high" | "medium" | "low" {
  if (status === "failed") {
    return "high";
  }
  if (status === "processing" || status === "queued") {
    return "medium";
  }
  if (status === "completed") {
    return "low";
  }
  return "default";
}


export function ReviewList({ reviews }: { reviews: ReviewJob[] }) {
  return (
    <Panel className="mt-6 overflow-hidden">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="section-kicker">Review jobs</p>
          <h2 className="font-display text-3xl text-white sm:text-4xl">Recent analysis runs</h2>
        </div>
        <div className="rounded-full border border-slate-700 bg-slate-900/70 px-4 py-2 text-sm text-slate-300">
          {reviews.length} stored jobs
        </div>
      </div>
      <div className="grid gap-4">
        {reviews.map((review) => (
          <Link
            key={review.id}
            href={`/reviews/${review.id}`}
            className="group rounded-[30px] border border-slate-700 bg-[linear-gradient(180deg,rgba(15,23,42,0.82),rgba(8,15,27,0.92))] p-5 transition hover:-translate-y-1 hover:border-ember hover:shadow-lg"
          >
            <div className="grid gap-5 xl:grid-cols-[1.2fr,0.8fr]">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="text-2xl font-semibold text-white">{review.submission.title}</h3>
                  <Badge tone={toneForSeverity(review.status)}>{review.status}</Badge>
                </div>
                <p className="max-w-3xl text-sm leading-7 text-slate-300">
                  {review.summary ?? "Awaiting processing summary."}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Badge>{review.submission.language}</Badge>
                  <Badge>{review.submission.source}</Badge>
                  <Badge>{review.issues.length} issues</Badge>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
                <MetaTile icon={Clock3} label="Created" value={formatDate(review.created_at)} />
                <MetaTile
                  icon={review.submission.source === "github_pr" ? GitPullRequestArrow : SearchCode}
                  label="Source channel"
                  value={review.submission.source === "github_pr" ? "GitHub PR" : "Direct input"}
                />
                <div className="flex items-center justify-between rounded-[22px] bg-slate-950 px-4 py-4 text-white">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-white/45">Open workspace</p>
                    <p className="mt-2 text-sm font-semibold">Inspect findings</p>
                  </div>
                  <ArrowUpRight className="h-5 w-5 transition group-hover:translate-x-1 group-hover:-translate-y-1" />
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </Panel>
  );
}

function MetaTile({
  icon: Icon,
  label,
  value
}: {
  icon: typeof Clock3;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[22px] border border-slate-700 bg-slate-900/70 px-4 py-4">
      <div className="mb-3 inline-flex rounded-full bg-white/10 p-2 text-slate-200 shadow-sm">
        <Icon className="h-4 w-4" />
      </div>
      <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400">{label}</p>
      <p className="mt-2 text-sm font-semibold leading-6 text-white">{value}</p>
    </div>
  );
}
