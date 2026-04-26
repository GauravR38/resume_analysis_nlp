import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Server, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getBackendUrl, ping, setBackendUrl } from "@/lib/api";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Resume Intelligence" },
      { name: "description", content: "Configure the Python FastAPI backend URL for Resume Intelligence." },
      { property: "og:title", content: "Settings" },
      { property: "og:description", content: "Configure backend URL." },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<"idle" | "checking" | "ok" | "err">("idle");
  const [errMsg, setErrMsg] = useState("");

  useEffect(() => { setUrl(getBackendUrl()); }, []);

  async function check() {
    setStatus("checking"); setErrMsg("");
    try {
      const r = await ping();
      if (r.status === "ok") { setStatus("ok"); toast.success("Backend is reachable"); }
      else { setStatus("err"); setErrMsg("Unexpected response"); }
    } catch (e) {
      setStatus("err");
      setErrMsg((e as Error).message);
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <header>
        <h1 className="text-3xl sm:text-4xl font-display font-bold">Settings</h1>
        <p className="text-muted-foreground mt-1">Point the app at your Python FastAPI backend.</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base"><Server className="size-4" /> Backend URL</CardTitle>
          <CardDescription>The base URL of the FastAPI service (e.g. <code>http://localhost:8000</code>).</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="url">URL</Label>
            <Input id="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="http://localhost:8000" />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              className="bg-gradient-primary text-primary-foreground"
              onClick={() => { setBackendUrl(url); toast.success("Saved"); check(); }}
            >
              Save
            </Button>
            <Button variant="outline" onClick={check} disabled={status === "checking"}>
              {status === "checking" ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
              Test connection
            </Button>
          </div>

          {status === "ok" && (
            <div className="flex items-center gap-2 text-sm text-success">
              <CheckCircle2 className="size-4" /> Backend is reachable.
            </div>
          )}
          {status === "err" && (
            <div className="flex items-start gap-2 text-sm text-destructive">
              <XCircle className="size-4 mt-0.5" />
              <div>
                <div>Cannot reach backend.</div>
                <div className="text-xs text-muted-foreground mt-0.5 font-mono break-all">{errMsg}</div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Run the backend</CardTitle>
          <CardDescription>Quick reference for starting the Python service.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p>1. Install dependencies:</p>
          <pre className="rounded-md bg-muted p-3 font-mono text-xs overflow-x-auto">pip install -r requirements.txt</pre>
          <p>2. Start the API:</p>
          <pre className="rounded-md bg-muted p-3 font-mono text-xs overflow-x-auto">uvicorn app.main:app --reload --port 8000</pre>
          <p>3. Or with Docker:</p>
          <pre className="rounded-md bg-muted p-3 font-mono text-xs overflow-x-auto">{`docker build -t resume-intel .
docker run -p 8000:8000 resume-intel`}</pre>
          <p className="text-muted-foreground">
            Note: when calling a non-HTTPS backend from this preview (which is HTTPS),
            most browsers block the request as mixed content. Run the frontend locally for HTTP backends,
            or expose the backend via HTTPS (ngrok, Cloudflare Tunnel, etc).
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
