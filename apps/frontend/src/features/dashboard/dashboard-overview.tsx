import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  GitBranchPlus,
  ShieldAlert,
  Sparkles,
  Workflow,
  Wrench
} from "lucide-react";

import type { ReviewJob } from "@aicodereview/shared";

import { Badge } from "@/components/ui/badge";
import { Panel } from "@/components/ui/panel";


function countByStatus(reviews: ReviewJob[], status: ReviewJob["status"]) {
  return reviews.filter((review) => review.status === status).length;
}

function countIssues(reviews: ReviewJob[]) {
  return reviews.reduce((sum, review) => sum + review.issues.length, 0);
}

function countGithub(reviews: ReviewJob[]) {
  return reviews.filter((review) => review.submission.source === "github_pr").length;
}

function buildIntensity(reviews: ReviewJob[]) {
  const seed = reviews.length === 0 ? [1, 2, 3, 2, 4, 3, 5] : reviews.map((review) => review.issues.length + 1);
  const normalized = seed.slice(0, 7);

  while (normalized.length < 7) {
    normalized.push(((normalized[normalized.length - 1] ?? 2) % 5) + 1);
  }

  return normalized;
}


export function DashboardOverview({ reviews }: { reviews: ReviewJob[] }) {
  const completed = countByStatus(reviews, "completed");
  const queued = countByStatus(reviews, "queued");
  const failed = countByStatus(reviews, "failed");
  const processing = countByStatus(reviews, "processing");
  const totalIssues = countIssues(reviews);
  const githubRuns = countGithub(reviews);
  const intensity = buildIntensity(reviews);

  return (
    <div className="grid gap-6">
      <div className="grid gap-6 xl:grid-cols-[1.3fr,0.7fr]">
        <Panel className="overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(249,115,22,0.16),transparent_24%),radial-gradient(circle_at_85%_12%,rgba(56,189,248,0.14),transparent_20%),linear-gradient(135deg,rgba(10,18,30,0.96),rgba(7,12,22,0.92))]">
          <div className="relative flex flex-col gap-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-4">
                <p className="section-kicker">Production workflow</p>
                <h2 className="max-w-3xl font-display text-3xl leading-tight text-white sm:text-4xl xl:text-5xl">
                  Move from raw diffs to review-ready findings with a dashboard that feels alive.
                </h2>
                <p className="max-w-2xl text-sm leading-7 text-slate-300">
                  Every review run layers static analysis, structured LLM output, background worker orchestration, and
                  optional GitHub publication into one unified control surface.
                </p>
              </div>
              <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-[11px] uppercase tracking-[0.24em] text-slate-300">
                Live posture
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard icon={CheckCircle2} label="Completed" value={String(completed)} caption="Runs that produced final findings" />
              <MetricCard icon={Clock3} label="Queued" value={String(queued)} caption="Waiting on worker capacity" />
              <MetricCard icon={Workflow} label="Processing" value={String(processing)} caption="Jobs currently executing" />
              <MetricCard icon={ShieldAlert} label="Failed" value={String(failed)} caption="Runs that need intervention" />
            </div>
            <div className="grid gap-4 lg:grid-cols-[1fr,1.1fr]">
              <div className="rounded-[30px] border border-white/10 bg-white/5 p-5">
                <div className="mb-5 flex items-center gap-3">
                  <div className="inline-flex rounded-full bg-ember/10 p-3 text-ember">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Review intensity</p>
                    <p className="text-lg font-semibold text-white">Seven-cycle operational pulse</p>
                  </div>
                </div>
                <div className="flex h-48 items-end gap-3">
                  {intensity.map((value, index) => (
                    <div key={`${value}-${index}`} className="flex flex-1 flex-col items-center gap-3">
                      <div
                        className="w-full rounded-t-[20px] bg-gradient-to-t from-ink via-pine to-sky-400 shadow-lg"
                        style={{ height: `${20 + value * 24}px` }}
                      />
                      <span className="text-[11px] uppercase tracking-[0.18em] text-slate-400">C{index + 1}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid gap-4">
                <OpsStrip
                  icon={Wrench}
                  label="Total issues surfaced"
                  value={String(totalIssues)}
                  tone="bg-amber-100 text-amber-800"
                />
                <OpsStrip
                  icon={GitBranchPlus}
                  label="GitHub-originated runs"
                  value={String(githubRuns)}
                  tone="bg-sky-100 text-sky-800"
                />
                <div className="rounded-[30px] bg-noir p-5 text-white">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.22em] text-white/45">Operator launch</p>
                      <p className="mt-2 max-w-md text-lg font-semibold leading-7">
                        Start a new review, feed the worker queue, and inspect the result from the findings deck.
                      </p>
                    </div>
                    <Badge tone="low">ready</Badge>
                  </div>
                  <Link
                    href="/new-review"
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-noir transition hover:bg-clay"
                  >
                    Launch review
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </Panel>
        <Panel id="github" className="overflow-hidden">
          <div className="flex h-full flex-col justify-between gap-6">
            <div className="space-y-5">
              <p className="section-kicker">GitHub automation</p>
              <h2 className="font-display text-3xl leading-tight text-white">Install once, review every pull request.</h2>
              <p className="text-sm leading-7 text-slate-300">
                Register repositories with installation IDs, verify webhook signatures, fetch changed files, and post
                structured summaries back to the PR thread.
              </p>
              <div className="space-y-3">
                <GitHubStep step="01" text="Register repository ownership and installation id." />
                <GitHubStep step="02" text="Route GitHub webhooks to `/api/v1/github/webhook`." />
                <GitHubStep step="03" text="Opened or synchronized PRs enqueue reviews automatically." />
              </div>
            </div>
            <div className="rounded-[26px] border border-white/10 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Delivery profile</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge>api</Badge>
                <Badge>webhook</Badge>
                <Badge>comment publishing</Badge>
                <Badge>installation token</Badge>
              </div>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  caption
}: {
  icon: typeof CheckCircle2;
  label: string;
  value: string;
  caption: string;
}) {
  return (
    <div className="rounded-[28px] border border-white/10 bg-white/5 p-4 transition hover:-translate-y-1 hover:shadow-lg">
      <div className="mb-4 inline-flex rounded-full bg-ember/10 p-3 text-ember">
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-white">{value}</p>
      <p className="mt-2 text-sm leading-6 text-slate-300">{caption}</p>
    </div>
  );
}

function OpsStrip({
  icon: Icon,
  label,
  value,
  tone
}: {
  icon: typeof Wrench;
  label: string;
  value: string;
  tone: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-[26px] border border-white/10 bg-white/5 p-5">
      <div className="flex items-center gap-4">
        <div className="inline-flex rounded-full bg-white/10 p-3 text-slate-200">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-slate-400">{label}</p>
          <p className="mt-1 text-lg font-semibold text-white">{value}</p>
        </div>
      </div>
      <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] ${tone}`}>active</span>
    </div>
  );
}

function GitHubStep({ step, text }: { step: string; text: string }) {
  return (
    <div className="flex gap-4 rounded-[22px] border border-white/10 bg-white/5 p-4">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-semibold text-white">
        {step}
      </div>
      <p className="text-sm leading-6 text-slate-300">{text}</p>
    </div>
  );
}
