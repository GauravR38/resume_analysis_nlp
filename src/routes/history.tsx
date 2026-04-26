import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { History, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { listHistory } from "@/lib/api";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "History — Resume Intelligence" },
      { name: "description", content: "Past resume analyses with ATS scores." },
      { property: "og:title", content: "Analysis History" },
      { property: "og:description", content: "Browse past resume analyses." },
    ],
  }),
  component: HistoryPage,
});

function HistoryPage() {
  const q = useQuery({ queryKey: ["history"], queryFn: listHistory, retry: 0 });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl sm:text-4xl font-display font-bold">History</h1>
        <p className="text-muted-foreground mt-1">All resume analyses stored on the backend.</p>
      </header>

      {q.isLoading && (
        <Card><CardContent className="p-8 flex items-center gap-3"><Loader2 className="size-4 animate-spin" /> Loading…</CardContent></Card>
      )}
      {q.isError && (
        <Card className="border-destructive/40">
          <CardHeader>
            <CardTitle className="text-base">Backend unavailable</CardTitle>
            <CardDescription>{(q.error as Error).message}</CardDescription>
          </CardHeader>
        </Card>
      )}
      {q.data && q.data.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            <History className="size-6 mx-auto mb-2" />
            No analyses yet — try one on the Analyze page.
          </CardContent>
        </Card>
      )}
      {q.data && q.data.length > 0 && (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted-foreground">
                    <th className="py-3 px-4 font-medium">When</th>
                    <th className="py-3 px-4 font-medium">File</th>
                    <th className="py-3 px-4 font-medium text-right">ATS</th>
                    <th className="py-3 px-4 font-medium text-right">Similarity</th>
                    <th className="py-3 px-4 font-medium text-right">Skill</th>
                    <th className="py-3 px-4 font-medium text-right">Coverage</th>
                  </tr>
                </thead>
                <tbody>
                  {q.data.map((r) => (
                    <tr key={r.id} className="border-b border-border/50 hover:bg-secondary/40">
                      <td className="py-3 px-4 text-muted-foreground">{new Date(r.created_at).toLocaleString()}</td>
                      <td className="py-3 px-4">{r.filename || <span className="text-muted-foreground">—</span>}</td>
                      <td className="py-3 px-4 text-right">
                        <Badge className={
                          r.ats_score >= 80 ? "bg-success/15 text-success border-success/30"
                          : r.ats_score >= 60 ? "bg-warning/15 text-warning border-warning/30"
                          : "bg-destructive/15 text-destructive border-destructive/30"
                        }>
                          {Math.round(r.ats_score)}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums">{Math.round(r.semantic_similarity)}%</td>
                      <td className="py-3 px-4 text-right tabular-nums">{Math.round(r.skill_match)}%</td>
                      <td className="py-3 px-4 text-right tabular-nums">{Math.round(r.keyword_coverage)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
