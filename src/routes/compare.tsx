import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BarChart3, Loader2, RefreshCw, Trophy } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bar, BarChart, CartesianGrid, Cell, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { getModelComparison } from "@/lib/api";

export const Route = createFileRoute("/compare")({
  head: () => ({
    meta: [
      { title: "Model Comparison — Baseline vs Semantic" },
      { name: "description", content: "Compare TF-IDF + Logistic Regression baseline vs Sentence-BERT semantic similarity on accuracy, precision, recall, F1." },
      { property: "og:title", content: "Model Comparison" },
      { property: "og:description", content: "Baseline ML vs Semantic NLP." },
    ],
  }),
  component: ComparePage,
});

function ComparePage() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["compare"], queryFn: () => getModelComparison(false), retry: 0 });

  const data = q.data;
  const chartData = data
    ? [
        { metric: "Accuracy", baseline: data.baseline.accuracy * 100, semantic: data.semantic.accuracy * 100 },
        { metric: "Precision", baseline: data.baseline.precision * 100, semantic: data.semantic.precision * 100 },
        { metric: "Recall", baseline: data.baseline.recall * 100, semantic: data.semantic.recall * 100 },
        { metric: "F1", baseline: data.baseline.f1 * 100, semantic: data.semantic.f1 * 100 },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl sm:text-4xl font-display font-bold">Model Comparison</h1>
          <p className="text-muted-foreground mt-1">TF-IDF + Logistic Regression vs Sentence-BERT</p>
        </div>
        <Button
          variant="outline"
          onClick={async () => {
            await qc.fetchQuery({ queryKey: ["compare", "refresh"], queryFn: () => getModelComparison(true) });
            qc.invalidateQueries({ queryKey: ["compare"] });
          }}
          disabled={q.isFetching}
        >
          {q.isFetching ? <Loader2 className="size-4 animate-spin mr-2" /> : <RefreshCw className="size-4 mr-2" />}
          Re-run evaluation
        </Button>
      </div>

      {q.isLoading && (
        <Card><CardContent className="p-8 flex items-center gap-3"><Loader2 className="size-4 animate-spin" /> Loading evaluation…</CardContent></Card>
      )}
      {q.isError && (
        <Card className="border-destructive/40">
          <CardHeader>
            <CardTitle className="text-base">Backend unavailable</CardTitle>
            <CardDescription>{(q.error as Error).message}</CardDescription>
          </CardHeader>
        </Card>
      )}

      {data && (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="border-primary/40 bg-gradient-surface">
              <CardContent className="p-5">
                <div className="text-xs uppercase tracking-wide text-muted-foreground">Better Model</div>
                <div className="mt-2 flex items-center gap-2">
                  <Trophy className="size-6 text-primary" />
                  <div className="font-display text-2xl font-bold capitalize text-gradient">
                    {data.better_model === "semantic" ? "Semantic Model" : "Baseline Model"}
                  </div>
                </div>
                <Badge variant="secondary" className="mt-3">test set: {data.test_size} samples</Badge>
              </CardContent>
            </Card>
            <ScoreBlock title="Baseline Accuracy" value={data.baseline.accuracy} sub="TF-IDF + LogReg" />
            <ScoreBlock title="Semantic Accuracy" value={data.semantic.accuracy} sub="Sentence-BERT" />
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base"><BarChart3 className="size-4" /> Side-by-side metrics</CardTitle>
              <CardDescription>All metrics in percent (higher is better).</CardDescription>
            </CardHeader>
            <CardContent style={{ height: 360 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="metric" stroke="var(--color-muted-foreground)" />
                  <YAxis domain={[0, 100]} stroke="var(--color-muted-foreground)" />
                  <Tooltip
                    contentStyle={{
                      background: "var(--color-popover)",
                      border: "1px solid var(--color-border)",
                      borderRadius: 8,
                      color: "var(--color-popover-foreground)",
                    }}
                  />
                  <Legend />
                  <Bar dataKey="baseline" name="Baseline (TF-IDF+LR)" radius={[6, 6, 0, 0]}>
                    {chartData.map((_, i) => <Cell key={i} fill="var(--color-chart-2)" />)}
                  </Bar>
                  <Bar dataKey="semantic" name="Semantic (S-BERT)" radius={[6, 6, 0, 0]}>
                    {chartData.map((_, i) => <Cell key={i} fill="var(--color-chart-1)" />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Raw metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="text-left py-2 pr-4 font-medium">Metric</th>
                      <th className="text-right py-2 px-4 font-medium">Baseline</th>
                      <th className="text-right py-2 pl-4 font-medium">Semantic</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(["accuracy", "precision", "recall", "f1"] as const).map((m) => (
                      <tr key={m} className="border-b border-border/50">
                        <td className="py-2 pr-4 capitalize">{m}</td>
                        <td className="py-2 px-4 text-right tabular-nums">{(data.baseline[m] * 100).toFixed(1)}%</td>
                        <td className="py-2 pl-4 text-right tabular-nums font-medium">{(data.semantic[m] * 100).toFixed(1)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

function ScoreBlock({ title, value, sub }: { title: string; value: number; sub: string }) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="text-xs uppercase tracking-wide text-muted-foreground">{title}</div>
        <div className="mt-2 font-display text-3xl font-bold tabular-nums">{(value * 100).toFixed(1)}%</div>
        <div className="text-xs text-muted-foreground mt-1">{sub}</div>
      </CardContent>
    </Card>
  );
}
