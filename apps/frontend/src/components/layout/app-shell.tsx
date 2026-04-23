import Link from "next/link";
import {
  BotMessageSquare,
  GitPullRequestArrow,
  Radar,
  ScanSearch,
  ShieldCheck,
  Sparkles
} from "lucide-react";
import type { ReactNode } from "react";


const navigation = [
  { href: "/", label: "Dashboard", icon: Radar },
  { href: "/new-review", label: "Launch Review", icon: BotMessageSquare },
  { href: "/#github", label: "GitHub Flow", icon: GitPullRequestArrow }
];


export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[1500px] flex-col px-4 pb-12 pt-6 sm:px-6 lg:px-8">
      <header className="animate-reveal relative mb-8 overflow-hidden rounded-[40px] border border-white/10 bg-aurora-metal px-6 py-6 text-white shadow-float sm:px-8 sm:py-8">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.16),transparent_20%),linear-gradient(135deg,transparent,rgba(255,255,255,0.06))]" />
        <div className="relative grid gap-8 xl:grid-cols-[1.3fr,0.7fr]">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.28em] text-white/70">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                AI review command center
              </span>
              <Signal tone="bg-emerald-400" text="Static analyzers online" />
              <Signal tone="bg-sky-300" text="Structured inference path" />
            </div>
            <div className="space-y-4">
              <h1 className="max-w-4xl font-display text-4xl leading-[0.98] sm:text-5xl xl:text-7xl">
                Build reviews that look and feel like operational software.
              </h1>
              <p className="max-w-2xl text-sm leading-7 text-slate-200 sm:text-base">
                Inspect live queue posture, route code through analyzers and LLM review, and ship structured findings to
                API consumers and GitHub with a more ambitious control-plane UI.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {navigation.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition hover:border-white/35 hover:bg-white/15"
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-2">
            <HeroTile
              icon={ScanSearch}
              label="Analysis Stack"
              value="Pylint, ESLint, queue orchestration"
              accent="from-amber-300/30 to-transparent"
            />
            <HeroTile
              icon={BotMessageSquare}
              label="Inference Layer"
              value="OpenAI-backed structured JSON review"
              accent="from-sky-300/30 to-transparent"
            />
            <HeroTile
              icon={GitPullRequestArrow}
              label="Delivery Path"
              value="API response and PR comment publishing"
              accent="from-emerald-300/30 to-transparent"
            />
            <HeroTile
              icon={ShieldCheck}
              label="Review Quality"
              value="Bugs, security, style, performance"
              accent="from-rose-300/30 to-transparent"
            />
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}

function Signal({ tone, text }: { tone: string; text: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className={`control-dot ${tone}`} />
      {text}
    </span>
  );
}

function HeroTile({
  icon: Icon,
  label,
  value,
  accent
}: {
  icon: typeof Radar;
  label: string;
  value: string;
  accent: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
      <div className={`absolute inset-0 bg-gradient-to-br ${accent}`} />
      <div className="relative">
        <div className="mb-4 inline-flex rounded-full bg-white/10 p-3 text-white">
          <Icon className="h-4 w-4" />
        </div>
        <p className="text-[11px] uppercase tracking-[0.24em] text-white/55">{label}</p>
        <p className="mt-2 text-sm font-semibold leading-6 text-white">{value}</p>
      </div>
    </div>
  );
}
