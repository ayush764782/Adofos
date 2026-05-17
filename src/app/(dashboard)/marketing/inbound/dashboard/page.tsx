/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useEffect, useState } from 'react'
import {
  TrendingUp, TrendingDown, Minus, BarChart2,
  Brain, Users, ShieldCheck, DollarSign, Heart
} from 'lucide-react'

// ── helpers ───────────────────────────────────────────────────────────────────

function Trend({ value }: { value: number | null }) {
  if (value === null) return <span className="text-zinc-600 text-xs">—</span>
  if (value > 0) return <span className="flex items-center gap-0.5 text-green-400 text-xs"><TrendingUp size={11} />{value}%</span>
  if (value < 0) return <span className="flex items-center gap-0.5 text-red-400 text-xs"><TrendingDown size={11} />{value}%</span>
  return <span className="flex items-center gap-0.5 text-zinc-500 text-xs"><Minus size={11} />0%</span>
}

function MetricTile({
  label, value, sub, trend, highlight,
}: { label: string; value: string; sub?: string; trend?: number | null; highlight?: boolean }) {
  return (
    <div className={`rounded-xl border p-4 flex flex-col gap-1.5 ${highlight ? 'border-indigo-500/30 bg-indigo-500/5' : 'border-zinc-800 bg-zinc-900/60'}`}>
      <span className="text-xs text-zinc-500 font-medium uppercase tracking-wider">{label}</span>
      <span className={`text-2xl font-bold ${highlight ? 'text-indigo-300' : 'text-white'}`}>{value}</span>
      <div className="flex items-center gap-2">
        {trend !== undefined && <Trend value={trend ?? null} />}
        {sub && <span className="text-xs text-zinc-600">{sub}</span>}
      </div>
    </div>
  )
}

function SectionHeader({ icon: Icon, title, color }: { icon: React.ElementType; title: string; color: string }) {
  return (
    <div className={`flex items-center gap-2 mb-3`}>
      <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${color}`}>
        <Icon size={14} className="text-white" />
      </div>
      <h2 className="text-sm font-semibold text-zinc-300 uppercase tracking-wider">{title}</h2>
    </div>
  )
}

// Mini bar chart (static, visual only)
function MiniBarChart({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(...data.map(d => d.value), 1)
  return (
    <div className="flex items-end gap-2 h-16 mt-2">
      {data.map(d => (
        <div key={d.label} className="flex flex-col items-center gap-1 flex-1">
          <div
            className="w-full bg-indigo-500/60 rounded-t-sm transition-all"
            style={{ height: `${(d.value / max) * 48}px`, minHeight: d.value > 0 ? '4px' : '0' }}
          />
          <span className="text-[9px] text-zinc-600">{d.label}</span>
        </div>
      ))}
    </div>
  )
}

// Gauge (0–100)
function Gauge({ value, target }: { value: number; target: number }) {
  const pct = Math.min(value / 100, 1)
  const color = value >= target ? '#22c55e' : value >= target * 0.7 ? '#f59e0b' : '#ef4444'
  const r = 36, cx = 44, cy = 44
  const circ = Math.PI * r
  const dash = pct * circ
  return (
    <svg width="88" height="52" viewBox="0 0 88 52">
      <path d={`M 8 44 A ${r} ${r} 0 0 1 80 44`} fill="none" stroke="#27272a" strokeWidth="8" strokeLinecap="round" />
      <path d={`M 8 44 A ${r} ${r} 0 0 1 80 44`} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
        strokeDasharray={`${dash} ${circ}`} />
      <text x={cx} y={cy - 4} textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">{value}</text>
      <text x={cx} y={cy + 10} textAnchor="middle" fill="#71717a" fontSize="8">/ {target}</text>
    </svg>
  )
}

// Sentiment badge
function SentimentBadge({ value }: { value: 'Positive' | 'Neutral' | 'Negative' | null }) {
  if (!value) return <span className="text-zinc-600 text-sm">—</span>
  const map = {
    Positive: 'bg-green-500/15 text-green-300 border-green-500/25',
    Neutral: 'bg-yellow-500/15 text-yellow-300 border-yellow-500/25',
    Negative: 'bg-red-500/15 text-red-300 border-red-500/25',
  }
  const dot = { Positive: '🟢', Neutral: '🟡', Negative: '🔴' }
  return (
    <span className={`px-2.5 py-1 rounded-md text-xs font-medium border ${map[value]}`}>
      {dot[value]} {value}
    </span>
  )
}

// Sentiment bar
function SentimentBar({ pos, neu, neg }: { pos: number; neu: number; neg: number }) {
  const total = pos + neu + neg || 1
  return (
    <div className="flex h-3 rounded-full overflow-hidden w-full mt-1">
      <div className="bg-green-500" style={{ width: `${(pos / total) * 100}%` }} title={`Positive ${pos}%`} />
      <div className="bg-yellow-500" style={{ width: `${(neu / total) * 100}%` }} title={`Neutral ${neu}%`} />
      <div className="bg-red-500" style={{ width: `${(neg / total) * 100}%` }} title={`Negative ${neg}%`} />
    </div>
  )
}

// Mini funnel
function Funnel({ stages }: { stages: { label: string; value: number }[] }) {
  const max = Math.max(...stages.map(s => s.value), 1)
  return (
    <div className="flex flex-col gap-1 mt-2">
      {stages.map((s, i) => (
        <div key={s.label} className="flex items-center gap-2">
          <span className="text-xs text-zinc-600 w-20 text-right">{s.label}</span>
          <div className="flex-1 h-5 bg-zinc-800 rounded overflow-hidden">
            <div
              className="h-full rounded transition-all"
              style={{
                width: `${(s.value / max) * 100}%`,
                background: `hsl(${240 - i * 30}, 70%, 55%)`,
              }}
            />
          </div>
          <span className="text-xs text-zinc-500 w-10">{s.value > 0 ? s.value : '—'}</span>
        </div>
      ))}
    </div>
  )
}

// Intent dot
function IntentDot({ status }: { status: 'Active' | 'Warning' | 'Inactive' | null }) {
  if (!status) return <span className="text-zinc-600 text-sm">—</span>
  const map = { Active: 'bg-green-500', Warning: 'bg-yellow-500', Inactive: 'bg-zinc-600' }
  return (
    <div className="flex items-center gap-2">
      <div className={`w-2.5 h-2.5 rounded-full ${map[status]}`} />
      <span className="text-sm text-zinc-300">{status}</span>
    </div>
  )
}

// ── Data aggregation from localStorage ───────────────────────────────────────

function useTableData() {
  const [data, setData] = useState<Record<string, any[]>>({})

  useEffect(() => {
    const keys = [
      'inbound_social', 'inbound_blog', 'inbound_video', 'inbound_email',
      'inbound_geo', 'inbound_darkfunnel', 'inbound_trust', 'inbound_pipeline', 'inbound_cs'
    ]
    const loaded: Record<string, any[]> = {}
    keys.forEach(k => {
      try { loaded[k] = JSON.parse(localStorage.getItem(k) || '[]') } catch { loaded[k] = [] }
    })
    setData(loaded)
  }, [])

  return data
}

function sum(rows: any[], field: string) {
  return rows.reduce((acc, r) => acc + (parseFloat(r[field]) || 0), 0)
}
function avg(rows: any[], field: string) {
  if (!rows.length) return 0
  return sum(rows, field) / rows.length
}
function latest(rows: any[], field: string) {
  if (!rows.length) return null
  return rows[rows.length - 1][field] ?? null
}

// ── Main dashboard ────────────────────────────────────────────────────────────

export default function InboundDashboard() {
  const d = useTableData()

  const social = d['inbound_social'] ?? []
  const blog = d['inbound_blog'] ?? []
  const video = d['inbound_video'] ?? []
  const email = d['inbound_email'] ?? []
  const geo = d['inbound_geo'] ?? []
  const dark = d['inbound_darkfunnel'] ?? []
  const trust = d['inbound_trust'] ?? []
  const pipeline = d['inbound_pipeline'] ?? []
  const cs = d['inbound_cs'] ?? []

  // Content metrics
  const totalSessions = sum(blog, 'organic_sessions')
  const totalSocialSessions = sum(social, 'social_sessions')
  const totalEngagements = sum(social, 'engagements')
  const emailCTR = avg(email, 'unique_click_rate')
  const latestSubscribers = latest(email, 'sent') // proxy

  // Platform breakdown for bar chart
  const platforms = ['LinkedIn', 'X', 'Reddit', 'Instagram', 'YouTube', 'Blog']
  const platformCounts = platforms.map(p => ({
    label: p.slice(0, 3),
    value: social.filter((r: any) => r.platform === p).length + blog.filter(() => p === 'Blog').length,
  }))

  // Best platform
  const platformEngagements = platforms.map(p => ({
    label: p,
    value: social.filter((r: any) => r.platform === p).reduce((a: number, r: any) => a + (parseFloat(r.engagements) || 0), 0),
  }))
  const bestPlatform = platformEngagements.sort((a, b) => b.value - a.value)[0]

  // GEO metrics
  const latestGeo = geo[geo.length - 1] ?? {}
  const geoSOM = parseFloat(latestGeo.citation_count) || 0
  const geoSentiment = latestGeo.sentiment ?? null
  const geoTraffic = sum(geo, 'ai_referral_traffic')

  // Dark funnel
  const latestDark = dark[dark.length - 1] ?? {}
  const brandedSearch = parseFloat(latestDark.branded_search_volume) || 0
  const directTraffic = parseFloat(latestDark.direct_traffic_sessions) || 0
  const communityMembers = parseFloat(latestDark.owned_community_total_members) || 0
  const activeMembers = parseFloat(latestDark.active_members_this_week) || 0
  const participationRate = communityMembers > 0 ? Math.round((activeMembers / communityMembers) * 100) : 0
  const intentStatus = latestDark.intent_triangulation_status ?? null

  // Trust
  const latestTrust = trust[trust.length - 1] ?? {}
  const nps = parseFloat(latestTrust.nps_score) || 0
  const sovPct = parseFloat(latestTrust.share_of_voice) || 0
  const sentPos = parseFloat(latestTrust.brand_sentiment_positive) || 0
  const sentNeu = parseFloat(latestTrust.brand_sentiment_neutral) || 0
  const sentNeg = parseFloat(latestTrust.brand_sentiment_negative) || 0

  // Pipeline
  const latestPipe = pipeline[pipeline.length - 1] ?? {}
  const pipelineValue = parseFloat(latestPipe.inbound_sourced_pipeline_value) || 0
  const mqls = parseFloat(latestPipe.mqls) || 0
  const sqls = parseFloat(latestPipe.sqls) || 0
  const mqlSqlRate = mqls > 0 ? Math.round((sqls / mqls) * 100) : 0
  const cpo = parseFloat(latestPipe.cost_per_opportunity) || 0
  const velocity = parseFloat(latestPipe.pipeline_velocity) || 0
  const inboundRevenue = parseFloat(latestPipe.inbound_revenue_attributed) || 0
  const funnelStages = [
    { label: 'Leads', value: parseFloat(latestPipe.inbound_leads) || 0 },
    { label: 'MQLs', value: mqls },
    { label: 'SQLs', value: sqls },
    { label: 'Opps', value: parseFloat(latestPipe.opportunities_created) || 0 },
    { label: 'Won', value: parseFloat(latestPipe.deals_won) || 0 },
  ]

  // CS
  const latestCS = cs[cs.length - 1] ?? {}
  const nrr = parseFloat(latestCS.net_revenue_retention) || 0
  const clv = parseFloat(latestCS.avg_customer_lifetime_value) || 0
  const churn = parseFloat(latestCS.logo_churn_rate) || 0
  const ttfv = parseFloat(latestCS.time_to_first_value) || 0
  const referralRate = parseFloat(latestCS.referrals) || 0

  const fmt$ = (n: number) => n > 0 ? `$${n.toLocaleString()}` : '—'
  const fmtN = (n: number) => n > 0 ? n.toLocaleString() : '—'
  const fmtPct = (n: number) => n > 0 ? `${n}%` : '—'

  return (
    <div className="p-6 space-y-6 pb-12">
      {/* Row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* MODULE 1 — Content Marketing */}
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5">
          <SectionHeader icon={BarChart2} title="Content Marketing" color="bg-indigo-600" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <MetricTile label="Blog Organic Sessions" value={fmtN(totalSessions)} trend={null} />
            <MetricTile label="Social Referral Traffic" value={fmtN(totalSocialSessions)} trend={null} />
            <MetricTile label="Email Click Rate" value={fmtPct(Math.round(emailCTR))} trend={null} />
            <MetricTile label="Best Platform" value={bestPlatform?.value > 0 ? bestPlatform.label : '—'} highlight />
          </div>
          <div className="mt-4">
            <span className="text-xs text-zinc-600 uppercase tracking-wider">Weekly Content Output (posts per platform)</span>
            <MiniBarChart data={platformCounts} />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
            <MetricTile label="Total Engagements" value={fmtN(totalEngagements)} trend={null} />
            <MetricTile label="Newsletter Subs" value={fmtN(latestSubscribers ?? 0)} trend={null} />
            <MetricTile label="Video Avg Duration" value={latest(video, 'avg_view_duration') ?? '—'} />
            <MetricTile label="SEO Top 3 Keywords" value={fmtN(sum(blog, 'top_3_keywords_count'))} />
          </div>
        </div>

        {/* MODULE 2 — GEO */}
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5">
          <SectionHeader icon={Brain} title="AI Search Visibility (GEO)" color="bg-violet-600" />
          <div className="flex items-start gap-6">
            <div className="flex flex-col items-center">
              <span className="text-xs text-zinc-500 mb-1">SOM Score</span>
              <Gauge value={geoSOM} target={90} />
            </div>
            <div className="grid grid-cols-2 gap-3 flex-1">
              <MetricTile label="AI Citations (week)" value={fmtN(sum(geo, 'citation_count'))} trend={null} />
              <MetricTile label="AI Referral Traffic" value={fmtN(geoTraffic)} trend={null} />
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 flex flex-col gap-1.5">
                <span className="text-xs text-zinc-500 font-medium uppercase tracking-wider">AI Sentiment</span>
                <SentimentBadge value={geoSentiment} />
              </div>
              <MetricTile label="Missing Mentions" value={fmtN(sum(geo, 'competitor_mentioned_count'))} />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-xs text-zinc-600 uppercase tracking-wider">Top AI Referral Queries</span>
            {geo.length === 0 ? (
              <p className="text-xs text-zinc-700 mt-2 italic">No data yet — add entries in Data Entry.</p>
            ) : (
              <table className="w-full mt-2 text-xs">
                <thead><tr className="text-zinc-600 border-b border-zinc-800">
                  <th className="text-left py-1">Query</th><th className="text-right py-1">Traffic</th>
                </tr></thead>
                <tbody>
                  {geo.slice(-5).map((r: any, i: number) => (
                    <tr key={i} className="border-b border-zinc-800/50">
                      <td className="py-1 text-zinc-400 truncate max-w-[200px]">{r.prompt_text || '—'}</td>
                      <td className="py-1 text-right text-zinc-300">{r.ai_referral_traffic || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Row 2 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* MODULE 3 — Dark Funnel */}
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5">
          <SectionHeader icon={Users} title="Dark Funnel & Community" color="bg-amber-600" />
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <MetricTile label="Branded Search Vol." value={fmtN(brandedSearch)} trend={null} />
            <MetricTile label="Direct Traffic" value={fmtN(directTraffic)} trend={null} />
            <MetricTile label="Community Members" value={fmtN(communityMembers)} trend={null} />
            <MetricTile label="Active Members" value={fmtN(activeMembers)} trend={null} />
            <MetricTile label="Participation Rate" value={fmtPct(participationRate)} trend={null} />
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 flex flex-col gap-1.5">
              <span className="text-xs text-zinc-500 font-medium uppercase tracking-wider">Intent Status</span>
              <IntentDot status={intentStatus} />
            </div>
          </div>
          <div className="mt-3 rounded-xl border border-zinc-800 bg-zinc-900/60 p-3">
            <span className="text-xs text-zinc-500">Top &quot;How Did You Hear?&quot; Source</span>
            <p className="text-sm text-zinc-200 mt-1">{latestDark.top_how_did_you_hear ?? '—'}</p>
          </div>
        </div>

        {/* MODULE 4 — Trust & Authority */}
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5">
          <SectionHeader icon={ShieldCheck} title="Trust & Authority Signals" color="bg-teal-600" />
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <MetricTile label="NPS Score" value={nps > 0 ? String(nps) : '—'} sub="target 70+" highlight={nps >= 70} />
            <MetricTile label="Share of Voice" value={fmtPct(sovPct)} trend={null} />
            <MetricTile label="G2 New Reviews" value={fmtN(sum(trust, 'new_g2_reviews'))} />
            <MetricTile label="Avg G2 Rating" value={avg(trust, 'avg_g2_rating') > 0 ? avg(trust, 'avg_g2_rating').toFixed(1) : '—'} />
            <MetricTile label="Earned Media" value={fmtN(sum(trust, 'earned_media_citations'))} />
            <MetricTile label="Repeat Visitor Rate" value={fmtPct(Math.round(avg(trust, 'repeat_visitor_rate')))} />
          </div>
          <div className="mt-3">
            <span className="text-xs text-zinc-600 uppercase tracking-wider">Brand Sentiment</span>
            <SentimentBar pos={sentPos} neu={sentNeu} neg={sentNeg} />
            <div className="flex gap-4 mt-1.5 text-xs text-zinc-600">
              <span className="text-green-400">{sentPos}% Positive</span>
              <span className="text-yellow-400">{sentNeu}% Neutral</span>
              <span className="text-red-400">{sentNeg}% Negative</span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 3 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* MODULE 5 — Pipeline */}
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5">
          <SectionHeader icon={DollarSign} title="Pipeline & Revenue" color="bg-green-700" />
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <MetricTile label="Inbound Pipeline" value={fmt$(pipelineValue)} highlight={pipelineValue > 0} />
            <MetricTile label="MQL→SQL Rate" value={fmtPct(mqlSqlRate)} sub="target 25%" highlight={mqlSqlRate >= 25} />
            <MetricTile label="Cost Per Opp." value={fmt$(cpo)} />
            <MetricTile label="Pipeline Velocity" value={velocity > 0 ? `${velocity}d` : '—'} />
            <MetricTile label="Inbound Revenue MTD" value={fmt$(inboundRevenue)} highlight={inboundRevenue > 0} />
            <MetricTile label="CAC Payback" value={latestPipe.cac_payback_period ? `${latestPipe.cac_payback_period}mo` : '—'} />
          </div>
          <div className="mt-3">
            <span className="text-xs text-zinc-600 uppercase tracking-wider">Funnel</span>
            <Funnel stages={funnelStages} />
          </div>
        </div>

        {/* MODULE 6 — Customer Success */}
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5">
          <SectionHeader icon={Heart} title="Customer Success & Expansion" color="bg-pink-700" />
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <MetricTile label="NRR" value={fmtPct(nrr)} sub="target >106%" highlight={nrr >= 106} />
            <MetricTile label="Customer LTV" value={fmt$(clv)} />
            <MetricTile label="Logo Churn" value={fmtPct(churn)} sub="target <3%" highlight={churn > 0 && churn < 3} />
            <MetricTile label="Expansion Rev. Rate" value={fmtPct(Math.round(avg(cs, 'expansion_mrr')))} />
            <MetricTile label="Referral Rate" value={fmtN(referralRate)} />
            <MetricTile label="Time to First Value" value={ttfv > 0 ? `${ttfv}d` : '—'} />
          </div>
        </div>
      </div>
    </div>
  )
}
