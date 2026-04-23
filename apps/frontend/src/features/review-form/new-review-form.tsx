"use client";

import Editor from "@monaco-editor/react";
import type { ReviewSubmissionRequest } from "@aicodereview/shared";
import {
  Bot,
  Braces,
  Github,
  Orbit,
  SendHorizontal,
  Sparkles,
  WandSparkles
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Badge } from "@/components/ui/badge";
import { Panel } from "@/components/ui/panel";
import { submitReview } from "@/lib/api";


const starterCode = `def insecure_compare(a: str, b: str) -> bool:
    if len(a) != len(b):
        return False
    for index in range(len(a)):
        if a[index] != b[index]:
            return False
    return True
`;


export function NewReviewForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [formData, setFormData] = useState<ReviewSubmissionRequest>({
    title: "Authentication helper review",
    language: "python",
    code: starterCode,
    source: "direct",
    metadata: {
      team: "platform"
    }
  });

  function updateField<K extends keyof ReviewSubmissionRequest>(key: K, value: ReviewSubmissionRequest[K]) {
    setFormData((current) => ({ ...current, [key]: value }));
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    startTransition(async () => {
      try {
        const response = await submitReview(formData);
        router.push(`/reviews/${response.job_id}`);
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : "Unable to submit review.");
      }
    });
  }

  return (
    <div className="space-y-6">
      <Panel className="overflow-hidden bg-noir text-white">
        <div className="relative grid gap-6 xl:grid-cols-[1.2fr,0.8fr]">
          <div className="space-y-4">
            <p className="text-xs uppercase tracking-[0.26em] text-white/45">Launch review workflow</p>
            <h2 className="max-w-3xl font-display text-4xl leading-tight sm:text-5xl">
              Compose the input, route it through analysis, and land structured findings fast.
            </h2>
            <p className="max-w-2xl text-sm leading-7 text-slate-300">
              This workspace turns a snippet or PR diff into a queued review job with static analysis, a structured prompt,
              and a normalized finding payload the rest of the platform can render consistently.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
            <LaunchStrip icon={Braces} label="Analyze" value="Language-aware linting before inference" />
            <LaunchStrip icon={Bot} label="Synthesize" value="Structured JSON issue generation" />
            <LaunchStrip icon={Github} label="Deliver" value="API surface and optional PR comment publish" />
          </div>
        </div>
      </Panel>
      <form className="grid gap-6 xl:grid-cols-[0.62fr,1.38fr]" onSubmit={onSubmit}>
        <div className="grid gap-6">
          <Panel className="overflow-hidden">
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="section-kicker">Submission controls</p>
                  <h2 className="mt-2 font-display text-3xl text-white">Describe the workload.</h2>
                </div>
                <Badge tone="medium">{formData.source}</Badge>
              </div>
              <p className="text-sm leading-6 text-slate-300">
                Queue a direct code submission or a PR-backed payload. The worker will store the request, analyze the
                source, and build a structured review artifact.
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                <SignalCard icon={Braces} label="Static analyzers" value="Language-aware lint pass" />
                <SignalCard icon={Bot} label="AI review" value="Structured JSON findings" />
                <SignalCard icon={Orbit} label="Background job" value="Queued worker processing" />
              </div>
              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-200">Review title</span>
                <input
                  className="w-full rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-ember focus:ring-2 focus:ring-ember/10"
                  value={formData.title}
                  onChange={(event) => updateField("title", event.target.value)}
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block space-y-2">
                  <span className="text-sm font-medium text-slate-200">Language</span>
                  <select
                    className="w-full rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-ember focus:ring-2 focus:ring-ember/10"
                    value={formData.language}
                    onChange={(event) => updateField("language", event.target.value)}
                  >
                    <option value="python">Python</option>
                    <option value="javascript">JavaScript</option>
                    <option value="typescript">TypeScript</option>
                  </select>
                </label>
                <label className="block space-y-2">
                  <span className="text-sm font-medium text-slate-200">Source</span>
                  <select
                    className="w-full rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-ember focus:ring-2 focus:ring-ember/10"
                    value={formData.source}
                    onChange={(event) => updateField("source", event.target.value as ReviewSubmissionRequest["source"])}
                  >
                    <option value="direct">Direct code input</option>
                    <option value="github_pr">GitHub pull request</option>
                  </select>
                </label>
              </div>
              {errorMessage ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{errorMessage}</div>
              ) : null}
            </div>
          </Panel>
          <Panel className="overflow-hidden bg-gradient-to-br from-slate-950 via-noir to-pine text-white">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="rounded-full bg-white/10 p-3">
                  <WandSparkles className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.22em] text-white/50">Review contract</p>
                  <p className="mt-2 text-sm leading-7 text-slate-200">
                    Output is normalized into severity, category, description, and suggestion so the frontend, API, and
                    GitHub formatter all operate on the same review payload.
                  </p>
                </div>
              </div>
              <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-white/45">Pipeline steps</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Badge>persist submission</Badge>
                  <Badge>enqueue job</Badge>
                  <Badge>run analyzer</Badge>
                  <Badge>generate ai review</Badge>
                  <Badge>store issues</Badge>
                </div>
              </div>
              <button
                type="submit"
                disabled={isPending}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-noir transition hover:bg-clay disabled:cursor-not-allowed disabled:opacity-60"
              >
                <SendHorizontal className="h-4 w-4" />
                {isPending ? "Submitting..." : "Queue review job"}
              </button>
            </div>
          </Panel>
        </div>
        <Panel className="overflow-hidden p-0">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-700 px-6 py-5">
            <div>
              <p className="section-kicker">Code editor</p>
              <h2 className="mt-2 font-display text-3xl text-white">Review target</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge>{formData.language}</Badge>
              <Badge>{formData.source}</Badge>
              <Badge>{formData.code.length} chars</Badge>
            </div>
          </div>
          <Editor
            height="760px"
            defaultLanguage="python"
            language={formData.language === "typescript" ? "typescript" : formData.language}
            value={formData.code}
            onChange={(value) => updateField("code", value ?? "")}
            theme="vs-light"
            options={{
              fontSize: 14,
              minimap: { enabled: false },
              wordWrap: "on",
              padding: { top: 18 },
              scrollBeyondLastLine: false,
              smoothScrolling: true,
              roundedSelection: true
            }}
          />
        </Panel>
      </form>
    </div>
  );
}

function SignalCard({
  icon: Icon,
  label,
  value
}: {
  icon: typeof Bot;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[22px] border border-slate-700 bg-slate-900/70 p-4">
      <div className="mb-3 inline-flex rounded-full bg-ember/10 p-3 text-ember">
        <Icon className="h-4 w-4" />
      </div>
      <p className="text-[11px] uppercase tracking-[0.2em] text-slate-400">{label}</p>
      <p className="mt-2 text-sm font-semibold leading-6 text-white">{value}</p>
    </div>
  );
}

function LaunchStrip({
  icon: Icon,
  label,
  value
}: {
  icon: typeof Bot;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[24px] border border-white/10 bg-white/8 p-4 backdrop-blur-sm">
      <div className="mb-3 inline-flex rounded-full bg-white/10 p-3 text-white">
        <Icon className="h-4 w-4" />
      </div>
      <p className="text-[11px] uppercase tracking-[0.2em] text-white/50">{label}</p>
      <p className="mt-2 text-sm font-semibold leading-6 text-white">{value}</p>
    </div>
  );
}
