/**
 * Resume Intelligence API client.
 * Calls a user-configured Python FastAPI backend (URL stored in localStorage).
 * Default: http://localhost:8000 — change in /settings.
 */

const STORAGE_KEY = "resume_intel_backend_url";
const DEFAULT_URL = "http://localhost:8001";

export function getBackendUrl(): string {
  if (typeof window === "undefined") return DEFAULT_URL;
  return window.localStorage.getItem(STORAGE_KEY) || DEFAULT_URL;
}

export function setBackendUrl(url: string) {
  if (typeof window === "undefined") return;
  const trimmed = url.trim().replace(/\/+$/, "");
  window.localStorage.setItem(STORAGE_KEY, trimmed || DEFAULT_URL);
}

function url(path: string) {
  const base = getBackendUrl().replace(/\/+$/, "");
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const j = await res.json();
      msg = (j.detail || j.message || JSON.stringify(j)).toString();
    } catch {
      try { msg = await res.text(); } catch { /* noop */ }
    }
    throw new Error(msg);
  }
  return res.json() as Promise<T>;
}

// -------------------------- Types --------------------------
export interface AnalysisResult {
  id: number;
  ats_score: number;
  semantic_similarity: number;
  skill_match: number;
  keyword_coverage: number;
  matched_skills: string[];
  missing_skills: string[];
  resume_skills: string[];
  jd_skills: string[];
  matched_keywords: string[];
  missing_keywords: string[];
  reasoning: string[];
  section_scores: Record<string, number>;
  sections: Record<string, string>;
  rewrite: {
    rewritten: string;
    suggestions: { original: string; suggested: string; position: number }[];
    weak_count: number;
  };
  filename?: string;
}

export interface ModelMetric {
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
}

export interface ModelComparison {
  baseline: ModelMetric;
  semantic: ModelMetric;
  baseline_accuracy: number;
  semantic_accuracy: number;
  precision: { baseline: number; semantic: number };
  recall: { baseline: number; semantic: number };
  f1: { baseline: number; semantic: number };
  better_model: "baseline" | "semantic";
  test_size: number;
}

export interface HistoryItem {
  id: number;
  created_at: string;
  filename: string;
  ats_score: number;
  semantic_similarity: number;
  skill_match: number;
  keyword_coverage: number;
}

// -------------------------- Calls --------------------------

export async function ping(): Promise<{ status: string }> {
  const res = await fetch(url("/health"));
  return handle(res);
}

export async function analyzeResume(opts: {
  jobDescription: string;
  file?: File | null;
  resumeText?: string;
}): Promise<AnalysisResult> {
  const fd = new FormData();
  fd.append("job_description", opts.jobDescription);
  if (opts.file) fd.append("file", opts.file);
  if (opts.resumeText) fd.append("resume_text", opts.resumeText);
  const res = await fetch(url("/analyze_resume"), { method: "POST", body: fd });
  return handle(res);
}

export async function rewriteResume(text: string) {
  const res = await fetch(url("/rewrite"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  return handle<{
    rewritten: string;
    suggestions: { original: string; suggested: string; position: number }[];
    weak_count: number;
  }>(res);
}

export async function getModelComparison(refresh = false): Promise<ModelComparison> {
  const res = await fetch(url(`/model-comparison${refresh ? "?refresh=true" : ""}`));
  return handle(res);
}

export async function listHistory(): Promise<HistoryItem[]> {
  const res = await fetch(url("/history"));
  return handle(res);
}

export async function getHistoryItem(id: number): Promise<{
  id: number; created_at: string; filename: string; payload: AnalysisResult;
}> {
  const res = await fetch(url(`/history/${id}`));
  return handle(res);
}

export async function downloadReport(analysisId: number, includeComparison = true): Promise<Blob> {
  const res = await fetch(url("/generate_report"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ analysis_id: analysisId, include_model_comparison: includeComparison }),
  });
  if (!res.ok) {
    let msg = `Report failed (${res.status})`;
    try { msg = (await res.json()).detail || msg; } catch { /* noop */ }
    throw new Error(msg);
  }
  return res.blob();
}
