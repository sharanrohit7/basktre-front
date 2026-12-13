"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Bar, Line, Doughnut } from "react-chartjs-2";

import { useAuth } from "@/lib/auth";
import { getWorkspaceUsage, getDailyUsage } from "@/lib/api";
import type { WorkspaceUsage, DailyUsage } from "@/types";
import { providerColor } from "@/lib/pricing";
import { approxInr, formatRateAsOf, formatUsd } from "@/lib/money";
import { useFxRate } from "@/lib/useFxRate";
import RequestReceipt from "./RequestReceipt";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

// ─── Utility ─────────────────────────────────────────────────────────────────
function formatTime(isoString: string) {
  return new Date(isoString).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function formatDate(isoString: string) {
  return new Date(isoString).toLocaleDateString([], {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// Per-request costs in the table use 6 decimals; totals use 4.
function formatCost(n: number) {
  return formatUsd(n, { decimals: 6 });
}

function formatCostShort(n: number) {
  return formatUsd(n, { decimals: 4 });
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function MetricCard({
  label,
  value,
  sub,
  subColor,
  note,
  noteTitle,
}: {
  label: string;
  value: string | number;
  sub?: string;
  subColor?: string;
  /** Secondary figure, e.g. the approximate rupee value of a USD total. */
  note?: string | null;
  noteTitle?: string;
}) {
  return (
    <div style={styles.metric}>
      <div style={styles.metricLabel}>{label}</div>
      <div style={styles.metricValue}>{value}</div>
      {sub && (
        <div style={{ ...styles.metricSub, color: subColor || "var(--text-3)" }}>
          {sub}
        </div>
      )}
      {note && (
        <div title={noteTitle} style={styles.approxNote}>
          {note}
        </div>
      )}
    </div>
  );
}

function SectionCard({ title, sub, right, children }: { title: string; sub?: string; right?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div style={styles.card}>
      <div style={styles.cardHeader}>
        <div>
          <div style={styles.cardTitle}>{title}</div>
          {sub && <div style={styles.cardSub}>{sub}</div>}
        </div>
        {right && <div>{right}</div>}
      </div>
      {children}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const isSuccess = status === "success" || status === "completed";
  return (
    <span
      style={{
        display: "inline-block",
        fontSize: 12,
        fontWeight: 500,
        padding: "2px 8px",
        borderRadius: "var(--radius-sm)",
        background: isSuccess ? "var(--success-light)" : "var(--danger-light)",
        color: isSuccess ? "var(--success)" : "var(--danger)",
        
      }}
    >
      {status}
    </span>
  );
}

function ModelBadge({ model }: { model: string }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13, fontFamily: "var(--font-mono)", color: "var(--text)" }}>
      <span className="provider-line" style={{ background: providerColor(model), height: 14 }} aria-hidden="true" />
      {model}
    </span>
  );
}

function SkeletonBlock({ height = 20, width = "100%", style = {} }: { height?: number; width?: string | number; style?: React.CSSProperties }) {
  return (
    <div
      className="skeleton"
      style={{
        height,
        width,
        ...style,
      }}
    />
  );
}

function ErrorBanner({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div
      style={{
        background: "var(--danger-light)",
        border: "1px solid var(--danger-border)",
        borderRadius: "var(--radius-md)",
        padding: "12px 16px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        fontSize: 13,
        color: "var(--danger)",
        marginBottom: 16,
      }}
    >
      <span>{message}</span>
      {onRetry && (
        <button
          onClick={onRetry}
          className="btn-danger"
          style={{ padding: "4px 10px" }}
        >
          Retry
        </button>
      )}
    </div>
  );
}

// ─── Chart configs ────────────────────────────────────────────────────────────
// Input and output colors: graphite and brand violet, separable by lightness
// for colour-blind readers and both above 3:1 on the white card.
const INPUT_COLOR = "#3f4350";
const OUTPUT_COLOR = "#7a62e3";

// Canvas cannot read CSS variables, so resolve the design tokens once.
function cssVar(name: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

function chartInks() {
  return {
    text: cssVar("--text-3", "#6b7079"),
    grid: cssVar("--border", "#e4e4e7"),
    surface: cssVar("--surface", "#ffffff")
  };
}

const chartDefaults = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
};

function formatTokens(v: number) {
  if (v >= 1_000_000) return (v / 1_000_000).toFixed(1) + "M";
  if (v >= 1000) return (v / 1000).toFixed(1) + "K";
  return String(v);
}

// ─── Time buckets for the tokens chart ──────────────────────────────────────
// One bar per request stops being readable after a few dozen requests, so
// requests are summed into time buckets. The smallest bucket that keeps the
// chart at or under MAX_BUCKETS bars is used, and empty buckets are kept so
// the time axis stays even.
const MAX_BUCKETS = 48;
const MINUTE = 60_000;
const BUCKET_SIZES = [
  { ms: MINUTE, label: "minute" },
  { ms: 5 * MINUTE, label: "5 minutes" },
  { ms: 15 * MINUTE, label: "15 minutes" },
  { ms: 60 * MINUTE, label: "hour" },
  { ms: 6 * 60 * MINUTE, label: "6 hours" },
  { ms: 24 * 60 * MINUTE, label: "day" },
  { ms: 7 * 24 * 60 * MINUTE, label: "week" },
];

interface UsageBucket {
  start: number;
  end: number;
  input: number;
  output: number;
  requests: number;
  errors: number;
}

function bucketUsage(usage: WorkspaceUsage[]) {
  const times = usage.map((r) => new Date(r.created_at).getTime()).filter((t) => !Number.isNaN(t));
  if (times.length === 0) return { buckets: [] as UsageBucket[], size: BUCKET_SIZES[0] };
  const first = Math.min(...times);
  const last = Math.max(...times);
  const size =
    BUCKET_SIZES.find((b) => Math.floor(last / b.ms) - Math.floor(first / b.ms) + 1 <= MAX_BUCKETS) ??
    BUCKET_SIZES[BUCKET_SIZES.length - 1];
  // Buckets follow the local clock (e.g. hours start at :00 in UTC+5:30 too).
  const offset = new Date(first).getTimezoneOffset() * MINUTE;
  const floor = (t: number) => Math.floor((t - offset) / size.ms) * size.ms + offset;

  const start = floor(first);
  const count = Math.floor((floor(last) - start) / size.ms) + 1;
  const buckets: UsageBucket[] = Array.from({ length: count }, (_, i) => ({
    start: start + i * size.ms,
    end: start + (i + 1) * size.ms,
    input: 0,
    output: 0,
    requests: 0,
    errors: 0,
  }));
  for (const r of usage) {
    const t = new Date(r.created_at).getTime();
    if (Number.isNaN(t)) continue;
    const bucket = buckets[Math.floor((floor(t) - start) / size.ms)];
    if (!bucket) continue;
    bucket.input += r.input_tokens;
    bucket.output += r.output_tokens;
    bucket.requests += 1;
    if (r.status !== "success" && r.status !== "completed") bucket.errors += 1;
  }
  return { buckets, size };
}

function bucketLabel(t: number, sizeMs: number, spansDays: boolean) {
  const d = new Date(t);
  if (sizeMs >= 24 * 60 * MINUTE) return d.toLocaleDateString([], { month: "short", day: "numeric" });
  const time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  return spansDays ? `${d.toLocaleDateString([], { month: "short", day: "numeric" })} ${time}` : time;
}

function bucketRange(bucket: UsageBucket, sizeMs: number) {
  const start = new Date(bucket.start);
  const end = new Date(bucket.end - 1);
  if (sizeMs >= 24 * 60 * MINUTE) {
    const day = (d: Date) => d.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });
    return sizeMs > 24 * 60 * MINUTE ? `${day(start)} – ${day(end)}` : day(start);
  }
  const date = start.toLocaleDateString([], { month: "short", day: "numeric" });
  const time = (d: Date) => d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  return sizeMs === MINUTE ? `${date}, ${time(start)}` : `${date}, ${time(start)} – ${time(new Date(bucket.end))}`;
}

function buildBucketChart(usage: WorkspaceUsage[]) {
  const { buckets, size } = bucketUsage(usage);
  const spansDays =
    buckets.length > 0 && new Date(buckets[0].start).toDateString() !== new Date(buckets[buckets.length - 1].start).toDateString();
  const inks = chartInks();
  const data = {
    labels: buckets.map((b) => bucketLabel(b.start, size.ms, spansDays)),
    datasets: [
      {
        label: "Input tokens",
        data: buckets.map((b) => b.input),
        backgroundColor: INPUT_COLOR,
        // A 2px surface line separates the stacked segments.
        borderColor: inks.surface,
        borderWidth: { top: 2, right: 0, bottom: 0, left: 0 },
        borderSkipped: false as const,
        borderRadius: 0,
        stack: "tokens",
        maxBarThickness: 28,
      },
      {
        label: "Output tokens",
        data: buckets.map((b) => b.output),
        backgroundColor: OUTPUT_COLOR,
        borderRadius: { topLeft: 4, topRight: 4, bottomLeft: 0, bottomRight: 0 },
        borderSkipped: "bottom" as const,
        stack: "tokens",
        maxBarThickness: 28,
      },
    ],
  };
  const options = {
    ...chartDefaults,
    interaction: { mode: "index" as const, intersect: false },
    plugins: {
      ...chartDefaults.plugins,
      tooltip: {
        callbacks: {
          title: (items: any[]) => (items.length ? bucketRange(buckets[items[0].dataIndex], size.ms) : ""),
          label: (ctx: any) => ` ${ctx.dataset.label}: ${Number(ctx.parsed.y).toLocaleString()}`,
          footer: (items: any[]) => {
            if (!items.length) return "";
            const b = buckets[items[0].dataIndex];
            const lines = [`${b.requests.toLocaleString()} request${b.requests === 1 ? "" : "s"}`];
            if (b.errors > 0) lines.push(`${b.errors.toLocaleString()} failed`);
            return lines;
          },
        },
      },
    },
    scales: {
      x: {
        stacked: true,
        grid: { display: false },
        ticks: {
          font: { size: 11 },
          color: inks.text,
          maxRotation: 0,
          autoSkip: true,
          autoSkipPadding: 16,
          maxTicksLimit: 8,
        },
      },
      y: {
        stacked: true,
        beginAtZero: true,
        grid: { color: inks.grid },
        border: { display: false },
        ticks: { font: { size: 11 }, color: inks.text, maxTicksLimit: 5, callback: (v: any) => formatTokens(Number(v)) },
      },
    },
  };
  return { data, options, size, bucketCount: buckets.length };
}

function buildLineData(daily: DailyUsage[]) {
  const sorted = [...daily].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  // Point markers only while they can be told apart; hover still shows them.
  const pointRadius = sorted.length > 14 ? 0 : 3;
  return {
    labels: sorted.map((d) => formatDate(d.date)),
    datasets: [
      {
        label: "Prompt tokens",
        data: sorted.map((d) => d.prompt_tokens),
        borderColor: INPUT_COLOR,
        backgroundColor: "rgba(63, 67, 80, 0.06)",
        fill: true,
        tension: 0.3,
        pointRadius,
        pointHoverRadius: 5,
        pointBackgroundColor: INPUT_COLOR,
        borderWidth: 2,
        borderDash: [],
      },
      {
        label: "Completion tokens",
        data: sorted.map((d) => d.completion_tokens),
        borderColor: OUTPUT_COLOR,
        backgroundColor: "rgba(122, 98, 227, 0.08)",
        fill: true,
        tension: 0.3,
        pointRadius,
        pointHoverRadius: 5,
        pointBackgroundColor: OUTPUT_COLOR,
        borderWidth: 2,
        borderDash: [5, 3],
      },
    ],
  };
}

/**
 * Each model takes its provider's colour; a second or third model from the
 * same provider gets a lighter tint so slices stay distinguishable.
 */
function modelColors(models: string[]): Record<string, string> {
  const seen: Record<string, number> = {};
  const alphas = ["", "b3", "73", "4d"];
  const out: Record<string, string> = {};
  for (const m of models) {
    const varName = providerColor(m).slice(4, -1);
    const base = cssVar(varName, "#8b8f98");
    const n = seen[varName] ?? 0;
    seen[varName] = n + 1;
    out[m] = base.startsWith("#") && base.length === 7 ? base + alphas[Math.min(n, alphas.length - 1)] : base;
  }
  return out;
}

function buildModelData(usage: WorkspaceUsage[]) {
  const counts: Record<string, number> = {};
  usage.forEach((r) => {
    counts[r.model_tag] = (counts[r.model_tag] || 0) + r.total_tokens;
  });
  const labels = Object.keys(counts);
  const colors = modelColors(labels);
  return {
    labels,
    datasets: [
      {
        data: labels.map((l) => counts[l]),
        backgroundColor: labels.map((l) => colors[l]),
        borderWidth: 0,
        hoverOffset: 4,
      },
    ],
  };
}

function buildLineOptions() {
  const inks = chartInks();
  return {
    ...chartDefaults,
    interaction: { mode: "index" as const, intersect: false },
    plugins: {
      ...chartDefaults.plugins,
      tooltip: {
        callbacks: { label: (ctx: any) => ` ${ctx.dataset.label}: ${Number(ctx.parsed.y).toLocaleString()}` },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 11 }, color: inks.text, maxRotation: 0, autoSkip: true, autoSkipPadding: 16, maxTicksLimit: 6 },
      },
      y: {
        beginAtZero: true,
        grid: { color: inks.grid },
        border: { display: false },
        ticks: { font: { size: 11 }, color: inks.text, maxTicksLimit: 5, callback: (v: any) => formatTokens(Number(v)) },
      },
    },
  };
}

const donutOptions = {
  ...chartDefaults,
  cutout: "68%",
  plugins: {
    ...chartDefaults.plugins,
    tooltip: {
      callbacks: { label: (ctx: any) => ` ${ctx.label}: ${ctx.parsed.toLocaleString()} tok` },
    },
  },
};

// ─── Main component ───────────────────────────────────────────────────────────
export default function UsageDashboard() {
  const { activeWorkspace, token } = useAuth();
  // Rupee figures are approximate and shown only beside the USD cost totals.
  const { fxRate } = useFxRate(token, activeWorkspace?.id);
  const fxRateTitle = fxRate ? formatRateAsOf(fxRate) : undefined;
  const [usage, setUsage] = useState<WorkspaceUsage[]>([]);
  const [daily, setDaily] = useState<DailyUsage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [receipt, setReceipt] = useState<WorkspaceUsage | null>(null);

  const activeWsIdRef = useRef<number | undefined>(activeWorkspace?.id);
  activeWsIdRef.current = activeWorkspace?.id;

  const load = useCallback(async () => {
    if (!activeWorkspace || !token) return;
    const wsId = activeWorkspace.id;

    setLoading(true);
    setError(null);
    try {
      const [u, d] = await Promise.all([
        getWorkspaceUsage(token, wsId),
        getDailyUsage(token, wsId),
      ]);
      if (activeWsIdRef.current !== wsId) return;
      setUsage(u.data?.usage || []);
      setDaily(d.data?.daily_usage || []);
      setLastRefresh(new Date());
    } catch (e: any) {
      if (activeWsIdRef.current !== wsId) return;
      setError(e.message || "Failed to load usage data");
    } finally {
      if (activeWsIdRef.current !== wsId) return;
      setLoading(false);
    }
  }, [activeWorkspace, token]);

  useEffect(() => {
    setUsage([]);
    setDaily([]);
    setError(null);
    setLastRefresh(null);
  }, [activeWorkspace?.id]);

  useEffect(() => {
    load();
  }, [load]);

  if (!activeWorkspace) {
    return <EmptyState message="Please select a workspace to view analytics." />;
  }

  // ── Derived metrics ──────────────────────────────────────────────────────
  const totalTokens = usage.reduce((s, r) => s + r.total_tokens, 0);
  const totalCost = usage.reduce((s, r) => s + r.cost, 0);
  const totalInput = usage.reduce((s, r) => s + r.input_tokens, 0);
  const totalOutput = usage.reduce((s, r) => s + r.output_tokens, 0);
  const avgTokens = usage.length ? Math.round(totalTokens / usage.length) : 0;
  const successCount = usage.filter((r) => r.status === "success" || r.status === "completed").length;
  const successRate = usage.length ? Math.round((successCount / usage.length) * 100) : 0;

  const todayDaily = daily.length ? daily[daily.length - 1] : null;

  const modelTokens: Record<string, number> = {};
  usage.forEach((r) => {
    modelTokens[r.model_tag] = (modelTokens[r.model_tag] || 0) + r.total_tokens;
  });
  const topModel = Object.entries(modelTokens).sort((a, b) => b[1] - a[1])[0];

  const maxOutput = Math.max(...usage.map((r) => r.output_tokens), 1);
  const tokenChart = usage.length > 0 ? buildBucketChart(usage) : null;

  // ── Render helpers ───────────────────────────────────────────────────────
  const LegendItem = ({ items }: { items: { label: string; color: string; dashed?: boolean }[] }) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 14, fontSize: 12, color: "var(--text-2)" }}>
      {items.map((item) => (
        <span key={item.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: 2,
              background: item.color,
              display: "inline-block",
              flexShrink: 0,
              ...(item.dashed
                ? { background: "none", borderTop: `2px dashed ${item.color}`, height: 0, width: 16, borderRadius: 0 }
                : {}),
            }}
          />
          {item.label}
        </span>
      ))}
    </div>
  );

  return (
    <div style={styles.root}>
      {/* ── Header ── */}
      <div style={styles.header}>
        <div>
          <div style={styles.sectionLabel}>Overview</div>
          <h1 className="font-display" style={{ fontSize: 28, lineHeight: 1.1, marginTop: 4 }}>
            {activeWorkspace.name}
          </h1>
          {lastRefresh && (
            <div style={{ fontSize: 12, color: "var(--text-3)", marginTop: 4 }}>
              Last updated {lastRefresh.toLocaleTimeString()}
            </div>
          )}
        </div>
        <button onClick={load} disabled={loading} className="btn-secondary">
          {loading ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      {error && <ErrorBanner message={error} onRetry={load} />}

      {/* ── Metric cards ── */}
      <div style={styles.metricGrid}>
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} style={{ ...styles.metric }}>
              <SkeletonBlock height={12} width="60%" style={{ marginBottom: 12 }} />
              <SkeletonBlock height={28} width="80%" />
            </div>
          ))
        ) : (
          <>
            <MetricCard
              label="Total requests"
              value={usage.length}
              sub={`${successRate}% success rate`}
            />
            <MetricCard
              label="Total tokens"
              value={totalTokens.toLocaleString()}
              sub={`${totalInput} in · ${totalOutput} out`}
            />
            <MetricCard
              label="Total cost"
              value={formatCostShort(totalCost)}
              sub="USD this period"
              note={approxInr(totalCost, fxRate)}
              noteTitle={fxRateTitle}
            />
            <MetricCard
              label="Avg / request"
              value={avgTokens}
              sub="tokens per call"
            />
            <MetricCard
              label="Top model"
              value={topModel ? topModel[0] : "—"}
              sub={topModel ? `${topModel[1].toLocaleString()} tokens` : ""}
            />
          </>
        )}
      </div>

      {/* ── Stacked bars: input + output tokens per time bucket ── */}
      <SectionCard
        title="Tokens over time"
        sub={
          tokenChart
            ? `Input and output tokens per ${tokenChart.size.label} · ${usage.length.toLocaleString()} most recent requests`
            : "Input and output tokens over time"
        }
        right={
          <LegendItem
            items={[
              { label: "Input", color: INPUT_COLOR },
              { label: "Output", color: OUTPUT_COLOR },
            ]}
          />
        }
      >
        {loading ? (
          <SkeletonBlock height={220} />
        ) : !tokenChart ? (
          <EmptyState message="No requests yet" />
        ) : (
          <div style={{ position: "relative", width: "100%", height: 220 }}>
            <Bar
              data={tokenChart.data}
              options={tokenChart.options}
              aria-label={`Stacked bar chart of input and output tokens per ${tokenChart.size.label}, ${tokenChart.bucketCount} bars`}
            />
          </div>
        )}
      </SectionCard>

      {/* ── Two-col: Daily trend + Model donut ── */}
      <div style={styles.twoCol}>
        <SectionCard
          title="Daily token trend"
          sub="Prompt vs completion over time"
          right={
            <LegendItem
              items={[
                { label: "Prompt", color: INPUT_COLOR },
                { label: "Completion", color: OUTPUT_COLOR, dashed: true },
              ]}
            />
          }
        >
          {loading ? (
            <SkeletonBlock height={180} />
          ) : daily.length === 0 ? (
             <EmptyState message="No daily data" />
          ) : (
            <div style={{ position: "relative", width: "100%", height: 180 }}>
              <Line
                data={buildLineData(daily)}
                options={buildLineOptions()}
                aria-label="Line chart of prompt and completion tokens over days"
              />
            </div>
          )}
        </SectionCard>

        <SectionCard
          title="By model"
          sub="Token share across models"
        >
          {loading ? (
            <SkeletonBlock height={180} />
          ) : usage.length === 0 ? (
            <EmptyState message="No data" />
          ) : (
            <>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
                {Object.entries(modelTokens).map(([model, tokens]) => {
                  const colors = modelColors(Object.keys(modelTokens));
                  const pct = Math.round((tokens / totalTokens) * 100);
                  return (
                    <span key={model} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--text-2)" }}>
                      <span style={{ width: 10, height: 10, borderRadius: 2, background: colors[model], display: "inline-block" }} />
                      {model} <span style={{ color: "var(--text-3)", marginLeft: 2 }}>{pct}%</span>
                    </span>
                  );
                })}
              </div>
              <div style={{ position: "relative", width: "100%", height: 140 }}>
                <Doughnut
                  data={buildModelData(usage)}
                  options={donutOptions}
                  aria-label="Donut chart of token distribution by model"
                />
              </div>
            </>
          )}
        </SectionCard>
      </div>

      {/* ── Today's daily summary (from /usage/daily) ── */}
      {!loading && todayDaily && (
        <SectionCard
          title="Today's summary"
          sub={formatDate(todayDaily.date)}
        >
          <div style={styles.dailyGrid}>
            {[
              { label: "Prompt tokens", value: todayDaily.prompt_tokens.toLocaleString() },
              { label: "Completion tokens", value: todayDaily.completion_tokens.toLocaleString() },
              {
                label: "Total tokens",
                value: (todayDaily.prompt_tokens + todayDaily.completion_tokens).toLocaleString(),
              },
              {
                label: "Daily cost",
                value: formatCostShort(todayDaily.total_cost),
                note: approxInr(todayDaily.total_cost, fxRate),
              },
            ].map((item: { label: string; value: string; note?: string | null }) => (
              <div key={item.label} style={styles.dailyItem}>
                <div style={styles.dailyItemLabel}>{item.label}</div>
                <div style={styles.dailyItemValue}>{item.value}</div>
                {item.note && (
                  <div title={fxRateTitle} style={styles.approxNote}>
                    {item.note}
                  </div>
                )}
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {/* ── Request log table ── */}
      <SectionCard
        title="Request log"
        sub={`${usage.length.toLocaleString()} most recent requests. Select a row to see its receipt.`}
      >
        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
            {Array.from({ length: 4 }).map((_, i) => <SkeletonBlock key={i} height={42} style={{ marginBottom: 1 }} />)}
          </div>
        ) : usage.length === 0 ? (
          <EmptyState message="No requests found" />
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  {["#", "Time", "Model", "Input", "Output", "Total", "Cost", "Status"].map((h) => (
                    <th key={h} style={styles.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {usage.map((r) => (
                  <tr
                    key={r.id}
                    tabIndex={0}
                    onClick={() => setReceipt(r)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setReceipt(r);
                      }
                    }}
                    aria-label={`Request ${r.id}, ${r.model_tag}. Open receipt`}
                    className="cursor-pointer hover:bg-[var(--surface-hover)] focus-visible:bg-[var(--surface-hover)]"
                    style={{ borderBottom: "1px solid var(--border)" }}
                  >
                    <td style={{ ...styles.td, fontFamily: "var(--font-mono)", fontWeight: 500, color: "var(--text)" }}>
                      #{r.id}
                    </td>
                    <td style={{ ...styles.td, color: "var(--text-3)" }}>
                      {formatTime(r.created_at)}
                    </td>
                    <td style={styles.td}>
                      <ModelBadge model={r.model_tag} />
                    </td>
                    <td style={styles.td}>{r.input_tokens}</td>
                    <td style={styles.td}>{r.output_tokens}</td>
                    <td style={{ ...styles.td, fontWeight: 500, color: "var(--text)" }}>
                      {r.total_tokens}
                    </td>
                    <td style={{ ...styles.td, fontFamily: "var(--font-mono)", color: "var(--text-3)" }}>
                      {formatCost(r.cost)}
                    </td>
                    <td style={styles.td}>
                      <StatusBadge status={r.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
      <RequestReceipt request={receipt} onClose={() => setReceipt(null)} />
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div style={{ textAlign: "center", padding: "3rem", color: "var(--text-3)", fontSize: 14 }}>
      {message}
    </div>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles: Record<string, React.CSSProperties> = {
  root: {
    maxWidth: 1100,
    width: "100%",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    flexWrap: "wrap",
    gap: 16,
    marginBottom: 32,
  },
  sectionLabel: {
    fontSize: 14,
    color: "var(--text-3)",
  },
  metricGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
    gap: 16,
    marginBottom: 24,
  },
  metric: {
    background: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius-lg)",
    padding: "20px",
  },
  metricLabel: { fontSize: 13, color: "var(--text-2)", marginBottom: 8 },
  metricValue: { fontSize: 26, fontWeight: 600, letterSpacing: "-0.02em", color: "var(--text)", fontVariantNumeric: "tabular-nums", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  metricSub: { fontSize: 12, marginTop: 4 },
  approxNote: { fontSize: 11, color: "var(--text-3)", marginTop: 2, fontVariantNumeric: "tabular-nums" },
  card: {
    background: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius-lg)",
    padding: "24px",
    marginBottom: 24,
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
    flexWrap: "wrap",
    gap: 12,
  },
  cardTitle: { fontSize: 17, fontWeight: 600, color: "var(--text)" },
  cardSub: { fontSize: 13, color: "var(--text-3)", marginTop: 4 },
  twoCol: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: 24,
    marginBottom: 24,
  },
  dailyGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
    gap: 12,
  },
  dailyItem: {
    background: "var(--surface-sunken)",
    borderRadius: "var(--radius-md)",
    padding: "16px",
    border: "1px solid var(--border)",
  },
  dailyItemLabel: { fontSize: 12, color: "var(--text-3)", marginBottom: 4 },
  dailyItemValue: { fontSize: 20, fontWeight: 600, color: "var(--text)", fontVariantNumeric: "tabular-nums" },
  table: { width: "100%", borderCollapse: "collapse", fontSize: 14, textAlign: "left", fontVariantNumeric: "tabular-nums" },
  th: {
    fontWeight: 500,
    color: "var(--text-3)",
    fontSize: 13,
    padding: "0 12px 12px 0",
    borderBottom: "1px solid var(--border)",
    whiteSpace: "nowrap",
  },
  td: {
    padding: "14px 12px 14px 0",
    color: "var(--text-2)",
    whiteSpace: "nowrap",
  },
};
