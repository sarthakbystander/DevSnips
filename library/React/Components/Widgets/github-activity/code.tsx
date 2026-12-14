import { useEffect, useMemo, useRef, useState } from "react";

export interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4 | number;
}

export interface ContributionCalendarData {
  days: ContributionDay[];
  total: number;
}

export type GithubActivityPreset = "violet" | "emerald" | "sky" | "amber" | "rose";

export interface GithubActivityProps {
  /** GitHub username to fetch last 52 weeks of contributions for (defaults to "SurajDobar") */
  username?: string;
  /** Optional profile URL (defaults to https://github.com/{username}) */
  profileUrl?: string;
  /** Optional section heading (defaults to "GitHub Activity") */
  title?: string;
  /** Optional SSR/fallback contribution data */
  initialData?: ContributionCalendarData;
  /** Cache TTL in milliseconds (defaults to 2 hours) */
  cacheTtlMs?: number;
  /** Preset accent color name */
  colorPreset?: GithubActivityPreset;
  /** Custom hex accent color (e.g. "#8B5CF6"); overrides colorPreset */
  accentColor?: string;
  /** Optional custom className for the outer section */
  className?: string;
}

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const PRESET_COLORS: Record<GithubActivityPreset, string> = {
  violet: "#8B5CF6",
  emerald: "#10B981",
  sky: "#0EA5E9",
  amber: "#F59E0B",
  rose: "#F43F5E",
};

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.replace("#", "").trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function buildLevelStyles(hex: string): Record<number, { fill: string; stroke: string }> {
  const rgb = hexToRgb(hex) ?? { r: 139, g: 92, b: 246 };
  const { r, g, b } = rgb;
  return {
    0: { fill: "rgba(128, 128, 140, 0.14)", stroke: "rgba(128, 128, 140, 0.22)" },
    1: { fill: `rgba(${r}, ${g}, ${b}, 0.28)`, stroke: `rgba(${r}, ${g}, ${b}, 0.40)` },
    2: { fill: `rgba(${r}, ${g}, ${b}, 0.52)`, stroke: `rgba(${r}, ${g}, ${b}, 0.64)` },
    3: { fill: `rgba(${r}, ${g}, ${b}, 0.78)`, stroke: `rgba(${r}, ${g}, ${b}, 0.88)` },
    4: {
      fill: `rgb(${r}, ${g}, ${b})`,
      stroke: `rgba(${Math.min(255, r + 35)}, ${Math.min(255, g + 35)}, ${Math.min(255, b + 35)}, 0.95)`,
    },
  };
}

function getMonthLabels(days: ContributionDay[]): string[] {
  if (!days || days.length === 0) return MONTH_NAMES;
  const lastDate = new Date(days[days.length - 1].date);
  if (Number.isNaN(lastDate.getTime())) return MONTH_NAMES;

  const result: string[] = [];
  const endMonth = lastDate.getMonth();
  for (let i = 11; i >= 0; i--) {
    result.push(MONTH_NAMES[(endMonth - i + 12) % 12]);
  }
  return result;
}

export function GithubActivity({
  username = "SurajDobar",
  profileUrl,
  title = "GitHub Activity",
  initialData,
  cacheTtlMs = 2 * 60 * 60 * 1000,
  colorPreset = "violet",
  accentColor,
  className = "",
}: GithubActivityProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [scrollThumb, setScrollThumb] = useState({ widthPct: 45, leftPct: 0 });
  const [hoveredDay, setHoveredDay] = useState<ContributionDay | null>(null);

  const resolvedColor = accentColor || PRESET_COLORS[colorPreset] || PRESET_COLORS.violet;
  const levelStyles = useMemo(() => buildLevelStyles(resolvedColor), [resolvedColor]);

  const [calendar, setCalendar] = useState<ContributionCalendarData>(() => {
    const base = initialData ?? { days: [], total: 0 };
    const trimmed = (base.days || []).slice(-364);
    return {
      days: trimmed,
      total: base.total,
    };
  });

  useEffect(() => {
    if (initialData) {
      const trimmed = (initialData.days || []).slice(-364);
      setCalendar({ days: trimmed, total: initialData.total });
    }
  }, [initialData]);

  useEffect(() => {
    if (!username) return;
    const cacheKey = `github_contributions_${username}`;

    try {
      const cachedRaw = localStorage.getItem(cacheKey);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (cached?.data && Array.isArray(cached.data.days)) {
          const trimmedCached = cached.data.days.slice(-364);
          setCalendar({ days: trimmedCached, total: cached.data.total ?? 0 });
          if (Date.now() - cached.timestamp < cacheTtlMs) {
            return;
          }
        }
      }
    } catch {
      // Ignore storage errors
    }

    let cancelled = false;
    async function fetchContributions() {
      try {
        const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`);
        if (!res.ok) return;
        const data = await res.json();

        if (!cancelled && data && Array.isArray(data.contributions) && data.contributions.length > 0) {
          const days: ContributionDay[] = data.contributions.map((day: { date: string; count: number; level: number }) => ({
            date: day.date,
            count: day.count,
            level: day.level,
          }));
          const trimmedDays = days.slice(-364);
          const total = data.total?.lastYear ?? trimmedDays.reduce((acc, d) => acc + d.count, 0);
          const freshData: ContributionCalendarData = { days: trimmedDays, total };

          setCalendar(freshData);
          try {
            localStorage.setItem(cacheKey, JSON.stringify({ timestamp: Date.now(), data: freshData }));
          } catch {
            // Ignore quota errors
          }
        }
      } catch {
        // Keep fallback/initial data
      }
    }

    void fetchContributions();
    return () => {
      cancelled = true;
    };
  }, [username, cacheTtlMs]);

  const daysList = (calendar.days || []).slice(-364);
  const weeks: ContributionDay[][] = [];
  for (let i = 0; i < daysList.length; i += 7) {
    weeks.push(daysList.slice(i, i + 7));
  }

  const monthLabels = getMonthLabels(daysList);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || weeks.length === 0) return;

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const width = rect.width || 500;
      const cols = weeks.length;
      const rows = 7;
      const gap = width >= 640 ? 2.5 : 2;
      const cellSize = (width - gap * (cols - 1)) / cols;
      const height = rows * cellSize + gap * (rows - 1);
      const dpr = window.devicePixelRatio || 1;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.height = `${height}px`;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      weeks.forEach((week, wIdx) => {
        week.forEach((day, dIdx) => {
          const x = wIdx * (cellSize + gap);
          const y = dIdx * (cellSize + gap);
          const style = levelStyles[day.level] || levelStyles[0];
          const r = Math.min(2, cellSize / 4);
          const cw = Math.max(1, cellSize - 1);

          ctx.beginPath();
          if (typeof ctx.roundRect === "function") {
            ctx.roundRect(x + 0.5, y + 0.5, cw, cw, r);
          } else {
            ctx.rect(x + 0.5, y + 0.5, cw, cw);
          }
          ctx.fillStyle = style.fill;
          ctx.fill();
          ctx.strokeStyle = style.stroke;
          ctx.lineWidth = 1;
          ctx.stroke();
        });
      });
    };

    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [calendar, levelStyles]);

  const handleCanvasMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || weeks.length === 0) return;
    const rect = canvas.getBoundingClientRect();
    const cols = weeks.length;
    const gap = rect.width >= 640 ? 2.5 : 2;
    const cellSize = (rect.width - gap * (cols - 1)) / cols;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const col = Math.floor(x / (cellSize + gap));
    const row = Math.floor(y / (cellSize + gap));
    setHoveredDay(weeks[col]?.[row] || null);
  };

  const updateScrollIndicator = () => {
    const el = scrollRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    if (scrollWidth <= clientWidth) {
      setScrollThumb({ widthPct: 100, leftPct: 0 });
      return;
    }
    const widthPct = Math.max(15, (clientWidth / scrollWidth) * 100);
    const maxScroll = scrollWidth - clientWidth;
    const leftPct = (scrollLeft / maxScroll) * (100 - widthPct);
    setScrollThumb({ widthPct, leftPct });
  };

  useEffect(() => {
    updateScrollIndicator();
    window.addEventListener("resize", updateScrollIndicator);
    return () => window.removeEventListener("resize", updateScrollIndicator);
  }, []);

  const handleTrackPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const maxScroll = el.scrollWidth - el.clientWidth;
    el.scrollTo({ left: ratio * maxScroll, behavior: "auto" });
  };

  const resolvedUrl = profileUrl || `https://github.com/${username}`;

  return (
    <section className={`flex flex-col gap-3.5 scroll-mt-20 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <div className="w-fit">
            <h2 className="text-lg sm:text-xl font-semibold text-[var(--ds-color-foreground,#F5F1E8)] tracking-tight">
              {title}
            </h2>
            <span
              className="block h-[2px] w-6 rounded-full mt-1"
              style={{ backgroundColor: resolvedColor }}
            />
          </div>
          <p className="text-xs sm:text-[13px] text-[var(--ds-color-muted-foreground,#8A8882)] pt-0.5">
            {calendar.total} contributions logged over the last 52 weeks (364 days).
          </p>
        </div>

        <a
          href={resolvedUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs text-[var(--ds-color-muted-foreground,#8A8882)] hover:text-[var(--ds-color-foreground,#F5F1E8)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-focus-ring,#8B5CF6)]"
          aria-label={`View @${username} on GitHub`}
        >
          <span>@{username}</span>
          <svg
            className="w-3 h-3 transition-transform duration-200 motion-reduce:transition-none group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M17 7l-10 10" />
            <path d="M8 7l9 0l0 9" />
          </svg>
        </a>
      </div>

      <div className="rounded-xl border border-[var(--ds-color-border,#242424)] bg-[var(--ds-color-surface,#1A1A1A)] p-4 sm:p-5 flex flex-col gap-3 overflow-hidden shadow-sm">
        <div
          ref={scrollRef}
          onScroll={updateScrollIndicator}
          className="w-full overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          <div className="flex flex-col gap-2 w-full min-w-[500px] sm:min-w-0">
            <div className="flex justify-between text-[11px] text-[var(--ds-color-muted-foreground,#8A8882)] px-0.5 select-none">
              {monthLabels.map((m, idx) => (
                <span key={idx}>{m}</span>
              ))}
            </div>

            {weeks.length > 0 ? (
              <canvas
                ref={canvasRef}
                onMouseMove={handleCanvasMove}
                onMouseLeave={() => setHoveredDay(null)}
                title={
                  hoveredDay
                    ? `${hoveredDay.count} contribution${hoveredDay.count === 1 ? "" : "s"} on ${hoveredDay.date}`
                    : `${calendar.total} contributions over 52 weeks`
                }
                aria-label={`GitHub contribution heatmap: ${calendar.total} contributions in 52 weeks`}
                className="w-full block cursor-pointer"
              />
            ) : (
              <div className="h-[88px] flex items-center justify-center rounded-lg border border-dashed border-[var(--ds-color-border,#2A2A2A)] text-xs text-[var(--ds-color-muted-foreground,#8A8882)]">
                Loading contribution activity…
              </div>
            )}
          </div>
        </div>

        <div
          onPointerDown={handleTrackPointer}
          onPointerMove={(e) => {
            if (e.buttons === 1) handleTrackPointer(e);
          }}
          className="sm:hidden relative h-1.5 w-full rounded-full bg-[var(--ds-color-border,#242424)] cursor-pointer touch-none"
          aria-hidden="true"
        >
          <div
            className="absolute top-0 h-full rounded-full bg-[#3A3A3D] hover:bg-[#52525B] transition-[background-color] duration-150 motion-reduce:transition-none"
            style={{
              width: `${scrollThumb.widthPct}%`,
              left: `${scrollThumb.leftPct}%`,
            }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--ds-color-border,#242424)] text-xs text-[var(--ds-color-muted-foreground,#8A8882)]">
          <span>
            {hoveredDay
              ? `${hoveredDay.count} contribution${hoveredDay.count === 1 ? "" : "s"} on ${hoveredDay.date}`
              : `${calendar.total} contributions across 52 weeks (364 days)`}
          </span>

          <div className="flex items-center gap-1.5 select-none">
            <span className="text-[11px]">Less</span>
            {[0, 1, 2, 3, 4].map((lvl) => (
              <span
                key={lvl}
                className="w-2.5 h-2.5 rounded-[2px] border"
                style={{
                  backgroundColor: levelStyles[lvl].fill,
                  borderColor: levelStyles[lvl].stroke,
                }}
              />
            ))}
            <span className="text-[11px]">More</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default GithubActivity;
