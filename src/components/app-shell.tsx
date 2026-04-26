import { Link, useLocation } from "@tanstack/react-router";
import { Activity, BarChart3, History, Settings, Sparkles, Moon, Sun } from "lucide-react";
import { useTheme } from "./theme-provider";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const NAV = [
  { to: "/", label: "Dashboard", icon: Activity },
  { to: "/analyze", label: "Analyze", icon: Sparkles },
  { to: "/compare", label: "Model Comparison", icon: BarChart3 },
  { to: "/history", label: "History", icon: History },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const { theme, toggle } = useTheme();
  const loc = useLocation();

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-background text-foreground">
      {/* Sidebar */}
      <aside className="lg:w-64 lg:fixed lg:inset-y-0 border-b lg:border-b-0 lg:border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
        <div className="flex lg:flex-col h-full">
          <div className="flex items-center gap-2 px-5 py-5 lg:py-7 border-b border-sidebar-border">
            <div className="size-9 rounded-xl bg-gradient-primary shadow-glow grid place-items-center">
              <Sparkles className="size-5 text-primary-foreground" />
            </div>
            <div className="leading-tight">
              <div className="font-display text-base font-semibold">Resume Intel</div>
              <div className="text-xs text-muted-foreground">ATS · NLP · ML</div>
            </div>
          </div>

          <nav className="flex lg:flex-col gap-1 p-3 flex-1 overflow-x-auto">
            {NAV.map(({ to, label, icon: Icon }) => {
              const active = loc.pathname === to || (to !== "/" && loc.pathname.startsWith(to));
              return (
                <Link
                  key={to}
                  to={to}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all",
                    active
                      ? "bg-gradient-primary text-primary-foreground shadow-elegant"
                      : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                  )}
                >
                  <Icon className="size-4" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="hidden lg:block p-3 border-t border-sidebar-border">
            <Button variant="ghost" size="sm" className="w-full justify-start gap-2" onClick={toggle}>
              {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
              {theme === "dark" ? "Light mode" : "Dark mode"}
            </Button>
          </div>

          <Button variant="ghost" size="icon" className="lg:hidden ml-auto mr-3 self-center" onClick={toggle}>
            {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </Button>
        </div>
      </aside>

      <main className="flex-1 lg:pl-64">
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-10">{children}</div>
      </main>
    </div>
  );
}
