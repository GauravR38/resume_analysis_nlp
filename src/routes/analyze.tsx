import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Upload, FileText, Loader2, Download, Sparkles, AlertTriangle, CheckCircle2, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { analyzeResume, downloadReport, type AnalysisResult } from "@/lib/api";

export const Route = createFileRoute("/analyze")({
  head: () => ({
    meta: [
      { title: "Analyze Resume — Resume Intelligence" },
      { name: "description", content: "Upload a resume and a job description to get an explainable ATS score, skill-gap analysis, and rewrite suggestions." },
      { property: "og:title", content: "Analyze Resume" },
      { property: "og:description", content: "Explainable ATS scoring with semantic NLP." },
    ],
  }),
  component: AnalyzePage,
});

const SAMPLE_JD = `We're hiring a Senior Python Backend Engineer to build LLM-powered features.
Required: Python, FastAPI, PostgreSQL, Docker, AWS, REST APIs.
Nice to have: NLP, Sentence-BERT, scikit-learn, CI/CD, Kubernetes.`;

const SAMPLE_RESUME = `John Doe — Backend Engineer

Skills: Python, FastAPI, Django, PostgreSQL, Redis, Docker, AWS, REST API, Git, Linux.

Experience:
- Worked on a fintech API serving 5M req/day. Helped with the migration to FastAPI.
- Responsible for PostgreSQL schema design and Redis caching.
- Built CI/CD pipelines on GitHub Actions and Docker.

Projects:
- NLP email classifier with scikit-learn and TF-IDF.
- Personal blog using Django.

Education:
- B.Sc. Computer Science.`;

function AnalyzePage() {
  const [jd, setJd] = useState(SAMPLE_JD);
  const [resumeText, setResumeText] = useState(SAMPLE_RESUME);
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const qc = useQueryClient();

  const mut = useMutation({
    mutationFn: () => analyzeResume({
      jobDescription: jd,
      file,
      resumeText: file ? undefined : resumeText,
    }),
    onSuccess: (r) => {
      setResult(r);
      toast.success(`Analysis complete — ATS ${r.ats_score}/100`);
      qc.invalidateQueries({ queryKey: ["history"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const reportMut = useMutation({
    mutationFn: (id: number) => downloadReport(id, true),
    onSuccess: (blob, id) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = `resume_report_${id}.pdf`; a.click();
      URL.revokeObjectURL(url);
      toast.success("Report downloaded");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl sm:text-4xl font-display font-bold">Analyze Resume</h1>
        <p className="text-muted-foreground mt-1">Upload a PDF/DOCX or paste text, then add the job description.</p>
      </header>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Resume input */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><FileText className="size-4" /> Resume</CardTitle>
            <CardDescription>PDF/DOCX upload or pasted text.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <label className="block">
              <input
                type="file"
                accept=".pdf,.docx,.txt"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
              <div className="border-2 border-dashed border-border rounded-xl p-6 text-center hover:border-primary/60 hover:bg-secondary/40 cursor-pointer transition-colors">
                <Upload className="mx-auto size-6 text-muted-foreground mb-2" />
                <div className="text-sm font-medium">{file ? file.name : "Click to upload PDF or DOCX"}</div>
                <div className="text-xs text-muted-foreground">or paste text below</div>
              </div>
            </label>
            <Textarea
              rows={10}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              disabled={!!file}
              placeholder="Paste resume text here…"
              className="font-mono text-xs"
            />
          </CardContent>
        </Card>

        {/* JD input */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Sparkles className="size-4" /> Job description</CardTitle>
            <CardDescription>Paste the role you're targeting.</CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              rows={16}
              value={jd}
              onChange={(e) => setJd(e.target.value)}
              placeholder="Paste the job description…"
              className="font-mono text-xs"
            />
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button
          size="lg"
          className="bg-gradient-primary text-primary-foreground shadow-elegant hover:opacity-95"
          disabled={mut.isPending || (!file && resumeText.trim().length < 30) || jd.trim().length < 20}
          onClick={() => mut.mutate()}
        >
          {mut.isPending ? <Loader2 className="size-4 animate-spin mr-2" /> : <Sparkles className="size-4 mr-2" />}
          Run analysis
        </Button>
        {result && (
          <Button
            variant="outline"
            size="lg"
            disabled={reportMut.isPending}
            onClick={() => reportMut.mutate(result.id)}
          >
            {reportMut.isPending ? <Loader2 className="size-4 animate-spin mr-2" /> : <Download className="size-4 mr-2" />}
            Download PDF report
          </Button>
        )}
      </div>

      {result && <ResultView r={result} />}
    </div>
  );
}

function tone(score: number) {
  if (score >= 80) return "success";
  if (score >= 60) return "warning";
  return "destructive";
}

function ResultView({ r }: { r: AnalysisResult }) {
  const t = tone(r.ats_score);
  return (
    <div className="space-y-6">
      {/* Top scores */}
      <div className="grid gap-4 md:grid-cols-4">
        <BigScore label="ATS Score" value={r.ats_score} suffix="/100" tone={t as "success" | "warning" | "destructive"} highlight />
        <BigScore label="Semantic Similarity" value={r.semantic_similarity} suffix="%" />
        <BigScore label="Skill Match" value={r.skill_match} suffix="%" />
        <BigScore label="Keyword Coverage" value={r.keyword_coverage} suffix="%" />
      </div>

      <Tabs defaultValue="skills" className="w-full">
        <TabsList>
          <TabsTrigger value="skills">Skills</TabsTrigger>
          <TabsTrigger value="sections">Sections</TabsTrigger>
          <TabsTrigger value="rewrite">Rewriting</TabsTrigger>
          <TabsTrigger value="explain">Explainability</TabsTrigger>
        </TabsList>

        <TabsContent value="skills" className="mt-4">
          <div className="grid lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <CheckCircle2 className="size-4 text-success" /> Matched skills ({r.matched_skills.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {r.matched_skills.length === 0 && <p className="text-sm text-muted-foreground">No skill matches found.</p>}
                {r.matched_skills.map((s) => (
                  <Badge key={s} className="bg-success/15 text-success border-success/30 hover:bg-success/20">{s}</Badge>
                ))}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <AlertTriangle className="size-4 text-warning" /> Missing skills ({r.missing_skills.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {r.missing_skills.length === 0 && <p className="text-sm text-muted-foreground">Nothing missing 🎉</p>}
                {r.missing_skills.map((s) => (
                  <Badge key={s} variant="outline" className="border-warning/40 text-warning">{s}</Badge>
                ))}
              </CardContent>
            </Card>
          </div>

          <Card className="mt-4">
            <CardHeader>
              <CardTitle className="text-base">Missing keywords (JD vocabulary)</CardTitle>
              <CardDescription>Words present in the JD but not in the resume.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-1.5">
              {r.missing_keywords.length === 0 && <p className="text-sm text-muted-foreground">No gaps.</p>}
              {r.missing_keywords.slice(0, 40).map((k) => (
                <Badge key={k} variant="secondary" className="font-mono text-[10px]">{k}</Badge>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sections" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Section-wise alignment</CardTitle>
              <CardDescription>How each parsed section matches the JD.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(r.section_scores).map(([k, v]) => (
                <div key={k}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="capitalize text-sm font-medium">{k}</span>
                    <span className="text-sm text-muted-foreground tabular-nums">{Math.round(v)}%</span>
                  </div>
                  <Progress value={v} className="h-2" />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rewrite" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Wand2 className="size-4" /> Rewrite suggestions ({r.rewrite.weak_count})
              </CardTitle>
              <CardDescription>Weak phrases detected and stronger alternatives.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {r.rewrite.suggestions.length === 0 && (
                <p className="text-sm text-muted-foreground">No weak phrases detected. Strong writing!</p>
              )}
              {r.rewrite.suggestions.slice(0, 30).map((s, i) => (
                <div key={i} className="flex items-center gap-2 text-sm rounded-md border border-border p-3">
                  <Badge variant="outline" className="font-mono">{s.original}</Badge>
                  <span className="text-muted-foreground">→</span>
                  <Badge className="bg-gradient-primary text-primary-foreground font-mono">{s.suggested}</Badge>
                </div>
              ))}
              {r.rewrite.rewritten && (
                <div>
                  <div className="text-xs uppercase tracking-wide text-muted-foreground mt-4 mb-2">Rewritten draft</div>
                  <pre className="whitespace-pre-wrap font-mono text-xs rounded-md bg-muted p-4 max-h-96 overflow-auto">{r.rewrite.rewritten}</pre>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="explain" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Why this score?</CardTitle>
              <CardDescription>Composition of the ATS score with reasoning.</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {r.reasoning.map((line, i) => (
                  <li key={i} className="flex gap-2 text-sm">
                    <span className="text-primary">▸</span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function BigScore({ label, value, suffix, tone, highlight }: {
  label: string; value: number; suffix: string;
  tone?: "success" | "warning" | "destructive"; highlight?: boolean;
}) {
  const cls = tone === "success" ? "text-success" : tone === "warning" ? "text-warning" : tone === "destructive" ? "text-destructive" : "";
  return (
    <Card className={highlight ? "border-primary/40 bg-gradient-surface shadow-elegant" : ""}>
      <CardContent className="p-5">
        <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
        <div className={`mt-2 font-display text-4xl font-bold tabular-nums ${highlight ? "text-gradient" : cls}`}>
          {Math.round(value)}<span className="text-base font-normal text-muted-foreground">{suffix}</span>
        </div>
        <Progress value={Math.min(100, value)} className="mt-3 h-1.5" />
      </CardContent>
    </Card>
  );
}
