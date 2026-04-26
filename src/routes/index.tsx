import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Activity, BarChart3, History, Server, Sparkles, FileText } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ping, listHistory, getBackendUrl } from "@/lib/api";

export const Route = createFileRoute("/")({
  component: Dashboard,
});

function Dashboard() {
  const health = useQuery({ queryKey: ["health"], queryFn: ping, retry: 0 });
  const history = useQuery({ queryKey: ["history"], queryFn: listHistory, retry: 0 });
  const backendUrl = getBackendUrl();

  const recent = history.data || [];
  const avgAts = recent.length ? Math.round(recent.reduce((s, r) => s + r.ats_score, 0) / recent.length) : 0;
  const best = recent.length ? Math.round(Math.max(...recent.map((r) => r.ats_score))) : 0;

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-border bg-gradient-surface p-8 sm:p-12 grid-bg">
        <div className="absolute inset-0 bg-gradient-primary opacity-[0.07] pointer-events-none" />
        <div className="relative max-w-3xl">
          <Badge variant="secondary" className="mb-4 gap-1">
            <Sparkles className="size-3" /> Sentence-BERT · TF-IDF · Logistic Regression
          </Badge>
          <h1 className="text-4xl sm:text-5xl font-display font-bold leading-tight">
            Beat the <span className="text-gradient">ATS</span> with explainable
            <br className="hidden sm:block" /> resume intelligence.
          </h1>
          <p className="mt-4 text-base sm:text-lg text-muted-foreground">
            Upload a resume, paste a job description, and get an ATS score, semantic similarity,
            skill-gap analysis, rewriting suggestions, and a head-to-head comparison of baseline ML
            vs semantic NLP.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild size="lg" className="bg-gradient-primary text-primary-foreground shadow-elegant hover:opacity-95">
              <Link to="/analyze">
                Analyze a resume <ArrowRight className="ml-1 size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/compare">View model comparison</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Backend status" value={health.isLoading ? "…" : health.data ? "Online" : "Offline"}
                  hint={backendUrl} icon={Server} tone={health.data ? "success" : "destructive"} />
        <StatCard label="Analyses run" value={String(recent.length)} hint="last 50 stored" icon={Activity} />
        <StatCard label="Avg ATS score" value={`${avgAts}`} hint="across history" icon={BarChart3} />
        <StatCard label="Best ATS score" value={`${best}`} hint="best resume so far" icon={Sparkles} />
      </section>

      {/* Feature grid */}
      <section className="grid gap-4 lg:grid-cols-3">
        <FeatureCard
          icon={Sparkles}
          title="Semantic + ATS scoring"
          desc="Sentence-BERT cosine similarity blended with skill match and keyword coverage into a single 0–100 ATS score."
          to="/analyze"
        />
        <FeatureCard
          icon={BarChart3}
          title="Baseline vs Semantic"
          desc="Train a TF-IDF + Logistic Regression baseline and benchmark accuracy, precision, recall and F1 against S-BERT."
          to="/compare"
        />
        <FeatureCard
          icon={FileText}
          title="Rewrite & report"
          desc="Detect weak phrases (worked on, helped with) and rewrite them. Export a polished PDF with all metrics."
          to="/analyze"
        />
      </section>

      {/* Recent */}
      {recent.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-xl font-semibold">Recent analyses</h2>
            <Button asChild variant="ghost" size="sm">
              <Link to="/history">View all <ArrowRight className="ml-1 size-3" /></Link>
            </Button>
          </div>
          <Card>
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                {recent.slice(0, 5).map((r) => (
                  <div key={r.id} className="flex items-center justify-between gap-4 p-4">
                    <div className="min-w-0">
                      <div className="font-medium truncate">{r.filename || `Analysis #${r.id}`}</div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(r.created_at).toLocaleString()}
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <ScorePill label="ATS" value={r.ats_score} />
                      <ScorePill label="Sim" value={r.semantic_similarity} muted />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>
      )}

      {/* Setup hint */}
      {!health.data && !health.isLoading && (
        <Card className="border-warning/40 bg-warning/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base"><History className="size-4" /> Backend not reachable</CardTitle>
            <CardDescription>
              Start the Python FastAPI backend, then set its URL on the Settings page.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm space-y-2">
            <p>Quick start: <code className="rounded bg-muted px-1.5 py-0.5">uvicorn app.main:app --port 8000</code></p>
            <Button asChild size="sm" variant="outline"><Link to="/settings">Open settings</Link></Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function StatCard({ label, value, hint, icon: Icon, tone }: {
  label: string; value: string; hint?: string; icon: React.ComponentType<{ className?: string }>;
  tone?: "success" | "destructive";
}) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
            <div className={`mt-1 text-2xl font-display font-semibold ${tone === "success" ? "text-success" : tone === "destructive" ? "text-destructive" : ""}`}>{value}</div>
            {hint && <div className="text-xs text-muted-foreground mt-1 truncate max-w-[12rem]">{hint}</div>}
          </div>
          <div className="size-10 rounded-lg bg-secondary grid place-items-center">
            <Icon className="size-5 text-muted-foreground" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function FeatureCard({ icon: Icon, title, desc, to }: {
  icon: React.ComponentType<{ className?: string }>; title: string; desc: string; to: "/analyze" | "/compare";
}) {
  return (
    <Card className="group hover:border-primary/50 transition-colors">
      <CardHeader>
        <div className="size-10 rounded-lg bg-gradient-primary grid place-items-center shadow-glow">
          <Icon className="size-5 text-primary-foreground" />
        </div>
        <CardTitle className="mt-3 text-lg">{title}</CardTitle>
        <CardDescription>{desc}</CardDescription>
      </CardHeader>
      <CardContent>
        <Link to={to} className="text-sm font-medium text-primary inline-flex items-center gap-1 group-hover:gap-2 transition-all">
          Try it <ArrowRight className="size-3.5" />
        </Link>
      </CardContent>
    </Card>
  );
}

function ScorePill({ label, value, muted }: { label: string; value: number; muted?: boolean }) {
  return (
    <div className={`text-right ${muted ? "text-muted-foreground" : ""}`}>
      <div className="text-xs">{label}</div>
      <div className="font-display font-semibold">{Math.round(value)}</div>
    </div>
  );
}
