/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useEffect, useState } from 'react'
import {
  TrendingUp, TrendingDown, Minus,
  Phone, Mail, Share2, CalendarCheck, GitBranch, DollarSign,
} from 'lucide-react'

// ── Helpers ───────────────────────────────────────────────────────────────────

function Trend({ value }: { value: number | null }) {
  if (value === null) return <span className="text-zinc-600 text-xs">—</span>
  if (value > 0) return <span className="flex items-center gap-0.5 text-green-400 text-xs"><TrendingUp size={11} />{value}%</span>
  if (value < 0) return <span className="flex items-center gap-0.5 text-red-400 text-xs"><TrendingDown size={11} />{value}%</span>
  return <span className="flex items-center gap-0.5 text-zinc-500 text-xs"><Minus size={11} />0%</span>
}

function MetricTile({
  label, value, sub, trend, highlight, danger,
}: { label: string; value: string; sub?: string; trend?: number | null; highlight?: boolean; danger?: boolean }) {
  const border = danger
    ? 'border-red-500/30 bg-red-500/5'
    : highlight
    ? 'border-indigo-500/30 bg-indigo-500/5'
    : 'border-zinc-800 bg-zinc-900/60'
  const textColor = danger ? 'text-red-300' : highlight ? 'text-indigo-300' : 'text-white'
  return (
    <div className={`rounded-xl border p-4 flex flex-col gap-1.5 ${border}`}>
      <span className="text-xs text-zinc-500 font-medium uppercase tracking-wider">{label}</span>
      <span className={`text-2xl font-bold ${textColor}`}>{value}</span>
      <div className="flex items-center gap-2">
        {trend !== undefined && <Trend value={trend ?? null} />}
        {sub && <span className="text-xs text-zinc-600">{sub}</span>}
      </div>
    </div>
  )
}

function SectionHeader({ icon: Icon, title, color }: { icon: React.ElementType; title: string; color: string }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${color}`}>
        <Icon size={14} className="text-white" />
      </div>
      <h2 className="text-sm font-semibold text-zinc-300 uppercase tracking-wider">{title}</h2>
    </div>
  )
}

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

function Gauge({ value, target, redBelow }: { value: number; target: number; redBelow?: number }) {
  const pct = Math.min(value / 100, 1)
  const threshold = redBelow ?? target * 0.7
  const color = value >= target ? '#22c55e' : value >= threshold ? '#f59e0b' : '#ef4444'
  const r = 36, cx = 44, cy = 44
  const circ = Math.PI * r
  const dash = pct * circ
  return (
    <svg width="88" height="52" viewBox="0 0 88 52">
      <path d={`M 8 44 A ${r} ${r} 0 0 1 80 44`} fill="none" stroke="#27272a" strokeWidth="8" strokeLinecap="round" />
      <path d={`M 8 44 A ${r} ${r} 0 0 1 80 44`} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
        strokeDasharray={`${dash} ${circ}`} />
      <text x={cx} y={cy - 4} textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">{value.toFixed(1)}</text>
      <text x={cx} y={cy + 10} textAnchor="middle" fill="#71717a" fontSize="8">/ {target}</text>
    </svg>
  )
}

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

// ── Data hook ─────────────────────────────────────────────────────────────────

function useOutboundData() {
  const [data, setData] = useState<Record<string, any[]>>({})

  useEffect(() => {
    const keys = [
      'outbound_activity', 'outbound_email', 'outbound_calls',
      'outbound_linkedin', 'outbound_meetings', 'outbound_sequences',
      'outbound_pipeline', 'outbound_revenue',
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
  const valid = rows.filter(r => r[field] !== undefined && r[field] !== '' && r[field] !== null)
  if (!valid.length) return 0
  return sum(valid, field) / valid.length
}
function latest(rows: any[], field: string) {
  if (!rows.length) return null
  return rows[rows.length - 1][field] ?? null
}
function fmt$(n: number) { return n > 0 ? `$${n.toLocaleString()}` : '—' }
function fmtN(n: number) { return n > 0 ? n.toLocaleString() : '—' }
function fmtPct(n: number) { return n > 0 ? `${n.toFixed(1)}%` : '—' }

// ── Dashboard ─────────────────────────────────────────────────────────────────

export default function OutboundDashboard() {
  const d = useOutboundData()

  const activity   = d['outbound_activity']   ?? []
  const email      = d['outbound_email']       ?? []
  const calls      = d['outbound_calls']       ?? []
  const meetings   = d['outbound_meetings']    ?? []
  const sequences  = d['outbound_sequences']   ?? []
  const pipeline   = d['outbound_pipeline']    ?? []
  const revenue    = d['outbound_revenue']     ?? []

  // ── Module 1 — Activity & Reach ──────────────────────────────────────────
  const totalCalls       = sum(activity, 'calls_attempted')
  const totalEmails      = sum(activity, 'emails_sent')
  const totalLinkedIn    = sum(activity, 'linkedin_dms_sent')
  const deliverability   = avg(activity, 'email_deliverability_rate')
  const bounceRate       = avg(activity, 'bounce_rate')
  const connectRate      = avg(calls, 'connect_rate')
  const uniqueICP        = sum(activity, 'unique_icp_accounts_touched')
  const listQuality      = avg(activity, 'list_quality_score')

  const activityMix = [
    { label: 'Calls', value: totalCalls },
    { label: 'Emails', value: totalEmails },
    { label: 'LinkedIn', value: totalLinkedIn },
  ]

  // ── Module 2 — Engagement & Conversation ────────────────────────────────
  const positiveReplyRate     = avg(email, 'positive_reply_rate')
  const signalReplyRate       = avg(email, 'signal_based_reply_rate')
  const emailResponseRate     = avg(email, 'reply_rate')
  const callConversationRate  = avg(calls, 'conversation_rate')
  const avgCallDuration       = latest(calls, 'avg_call_duration')
  const objectionWinRate      = avg(calls, 'objection_handling_win_rate')

  // Group email rows by touch_number for bar chart
  const touchGroups: Record<string, number[]> = {}
  email.forEach((r: any) => {
    const t = String(r.touch_number || 'N/A')
    if (!touchGroups[t]) touchGroups[t] = []
    touchGroups[t].push(parseFloat(r.reply_rate) || 0)
  })
  const touchBarData = Object.entries(touchGroups)
    .sort(([a], [b]) => Number(a) - Number(b))
    .slice(0, 6)
    .map(([label, vals]) => ({
      label: `T${label}`,
      value: vals.reduce((a, v) => a + v, 0) / vals.length,
    }))

  // ── Module 3 — Meeting Quality ───────────────────────────────────────────
  const totalMeetingsBooked   = meetings.length
  const heldMeetings          = meetings.filter((r: any) => r.meeting_held === true || r.meeting_held === 'true').length
  const noShowMeetings        = meetings.filter((r: any) => r.no_show === true || r.no_show === 'true').length
  const qualifiedMeetings     = meetings.filter((r: any) => r.qualified === true || r.qualified === 'true').length
  const oppCreated            = meetings.filter((r: any) => r.opp_created === true || r.opp_created === 'true').length
  const showRate              = totalMeetingsBooked > 0 ? (heldMeetings / totalMeetingsBooked) * 100 : 0
  const meetingToSQLRate      = heldMeetings > 0 ? (qualifiedMeetings / heldMeetings) * 100 : 0
  const noShowRate            = totalMeetingsBooked > 0 ? (noShowMeetings / totalMeetingsBooked) * 100 : 0
  const totalMeaningfulConvos = sum(calls, 'meaningful_conversations')
  const convToMeetingRate     = totalMeaningfulConvos > 0 ? (totalMeetingsBooked / totalMeaningfulConvos) * 100 : 0

  // ── Module 4 — Multi-Channel Breakdown ──────────────────────────────────
  const channelMeetings: Record<string, number> = {}
  meetings.forEach((r: any) => {
    const ch = r.source_channel || 'Other'
    channelMeetings[ch] = (channelMeetings[ch] || 0) + 1
  })
  const channelMeetingBars = Object.entries(channelMeetings).map(([label, value]) => ({ label: label.slice(0, 5), value }))

  const avgContactsPerAccount = avg(sequences, 'touches_per_prospect')
  const touchesPerMeeting     = avg(sequences, 'touches_per_meeting_booked')

  // Channel mix from sequences
  const channelPipeline: Record<string, number> = {}
  sequences.forEach((r: any) => {
    const ch = r.best_performing_channel || 'Other'
    channelPipeline[ch] = (channelPipeline[ch] || 0) + (parseFloat(r.pipeline_value_generated) || 0)
  })
  const channelPipelineBars = Object.entries(channelPipeline).map(([label, value]) => ({ label, value }))

  // ── Module 5 — Pipeline & Forecast ──────────────────────────────────────
  const pipelineSourced    = sum(pipeline, 'outbound_sourced_pipeline')
  const coverageRatio      = latest(pipeline, 'pipeline_coverage_ratio')
  const pipelineVelocity   = latest(pipeline, 'pipeline_velocity')
  const atRiskDeals        = sum(pipeline, 'at_risk_deals')
  const latestPipe         = pipeline[pipeline.length - 1] ?? {}
  const pipelineAccepted   = meetings.filter((r: any) => r.pipeline_accepted === true || r.pipeline_accepted === 'true').length
  const oppsCreated        = meetings.filter((r: any) => r.opp_created === true || r.opp_created === 'true').length
  const sdrAcceptedRate    = oppsCreated > 0 ? (pipelineAccepted / oppsCreated) * 100 : 0
  const meetingToOppRate   = heldMeetings > 0 ? (oppCreated / heldMeetings) * 100 : 0

  const funnelStages = [
    { label: 'Discovery', value: parseFloat(latestPipe.deals_discovery) || 0 },
    { label: 'Demo',      value: parseFloat(latestPipe.deals_demo) || 0 },
    { label: 'Proposal',  value: parseFloat(latestPipe.deals_proposal) || 0 },
    { label: 'Close',     value: parseFloat(latestPipe.deals_negotiation) || 0 },
  ]

  // ── Module 6 — Revenue & Outcome ────────────────────────────────────────
  const dealsClosed       = sum(revenue, 'deals_closed_won')
  const revenueClosed     = sum(revenue, 'revenue_closed')
  const winRate           = avg(revenue, 'win_rate')
  const avgDealSize       = avg(revenue, 'avg_deal_size')
  const latestRev         = revenue[revenue.length - 1] ?? {}
  const cacPayback        = parseFloat(latestRev.cac_payback_period) || 0
  const forecastVariance  = parseFloat(latestRev.forecast_variance) || 0

  const quotaBars = [
    { label: 'Growth Lead', value: parseFloat(latestRev.quota_attainment_rep1) || 0 },
    { label: 'Rep 2',       value: parseFloat(latestRev.quota_attainment_rep2) || 0 },
    { label: 'Rep 3',       value: parseFloat(latestRev.quota_attainment_rep3) || 0 },
    { label: 'Rep 4',       value: parseFloat(latestRev.quota_attainment_rep4) || 0 },
  ]

  const negativeSignals = [
    { label: 'Opt-Outs',                  value: parseFloat(latestRev.opt_outs) || 0 },
    { label: 'Spam Complaints',           value: parseFloat(latestRev.spam_complaints) || 0 },
    { label: 'Meeting No-Shows',          value: parseFloat(latestRev.meeting_no_shows) || 0 },
    { label: 'Ghosting After +Reply',     value: parseFloat(latestRev.ghosting_after_positive_reply) || 0 },
  ]

  return (
    <div className="p-6 space-y-6 pb-12">

      {/* Row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* MODULE 1 — Activity & Reach */}
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5">
          <SectionHeader icon={Phone} title="Activity & Reach" color="bg-indigo-600" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <MetricTile label="Total Calls Made"       value={fmtN(totalCalls)} />
            <MetricTile label="Total Emails Sent"      value={fmtN(totalEmails)} />
            <MetricTile label="LinkedIn DMs Sent"      value={fmtN(totalLinkedIn)} />
            <MetricTile label="Unique ICP Accounts"    value={fmtN(uniqueICP)} highlight />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3 flex flex-col gap-2">
              <span className="text-xs text-zinc-500 font-medium uppercase tracking-wider">Deliverability</span>
              <Gauge value={deliverability} target={95} redBelow={90} />
              <span className="text-[10px] text-zinc-600">target &gt;95%</span>
            </div>
            <MetricTile
              label="Email Bounce Rate"
              value={fmtPct(bounceRate)}
              sub="target <3%"
              danger={bounceRate > 5}
              highlight={bounceRate > 0 && bounceRate <= 3}
            />
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3 flex flex-col gap-2">
              <span className="text-xs text-zinc-500 font-medium uppercase tracking-wider">Connect Rate</span>
              <Gauge value={connectRate} target={13.3} />
              <span className="text-[10px] text-zinc-600">target 13.3%</span>
            </div>
            <MetricTile label="List Quality Score" value={fmtPct(listQuality)} highlight={listQuality >= 80} />
          </div>
          <div className="mt-4">
            <span className="text-xs text-zinc-600 uppercase tracking-wider">Weekly Activity Mix</span>
            <MiniBarChart data={activityMix} />
          </div>
        </div>

        {/* MODULE 2 — Engagement & Conversation */}
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5">
          <SectionHeader icon={Mail} title="Engagement & Conversation" color="bg-violet-600" />
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <MetricTile
              label="Positive Reply Rate"
              value={fmtPct(positiveReplyRate)}
              sub="target 3%, elite 5%+"
              highlight={positiveReplyRate >= 5}
            />
            <MetricTile
              label="Signal-Based Reply Rate"
              value={fmtPct(signalReplyRate)}
              sub="target 15-25%"
              highlight={signalReplyRate >= 15}
            />
            <MetricTile
              label="Email Response Rate"
              value={fmtPct(emailResponseRate)}
              sub="target 15-25%"
              highlight={emailResponseRate >= 15}
            />
            <MetricTile
              label="Call Conversation Rate"
              value={fmtPct(callConversationRate)}
            />
            <MetricTile
              label="Avg Call Duration"
              value={avgCallDuration ?? '—'}
              sub="target >93s"
            />
            <MetricTile
              label="Objection Win Rate"
              value={fmtPct(objectionWinRate)}
              highlight={objectionWinRate >= 60}
            />
          </div>
          <div className="mt-4">
            <span className="text-xs text-zinc-600 uppercase tracking-wider">Response Rate by Touch Number</span>
            {touchBarData.length > 0
              ? <MiniBarChart data={touchBarData} />
              : <p className="text-xs text-zinc-700 mt-2 italic">No email data yet.</p>
            }
          </div>
        </div>
      </div>

      {/* Row 2 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* MODULE 3 — Meeting Quality */}
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5">
          <SectionHeader icon={CalendarCheck} title="Meeting Quality" color="bg-amber-600" />
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <MetricTile label="Meetings Booked"         value={fmtN(totalMeetingsBooked)} />
            <MetricTile
              label="Meeting Show Rate"
              value={fmtPct(showRate)}
              sub="target >85%"
              highlight={showRate >= 85}
              danger={showRate > 0 && showRate < 80}
            />
            <MetricTile
              label="Meeting-to-SQL Rate"
              value={fmtPct(meetingToSQLRate)}
              highlight={meetingToSQLRate > 0}
            />
            <MetricTile
              label="Convo-to-Meeting Rate"
              value={fmtPct(convToMeetingRate)}
            />
            <MetricTile
              label="Qualified Meetings"
              value={fmtN(qualifiedMeetings)}
              highlight={qualifiedMeetings > 0}
            />
            <MetricTile
              label="No-Show Rate"
              value={fmtPct(noShowRate)}
              sub="red >20%"
              danger={noShowRate > 20}
            />
          </div>
        </div>

        {/* MODULE 4 — Multi-Channel Breakdown */}
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5">
          <SectionHeader icon={Share2} title="Multi-Channel Breakdown" color="bg-blue-600" />
          <div className="grid grid-cols-2 gap-3">
            <MetricTile label="Multi-Threading Score"   value={avgContactsPerAccount > 0 ? avgContactsPerAccount.toFixed(1) : '—'} sub="avg contacts/account" />
            <MetricTile label="Touches Per Meeting"     value={touchesPerMeeting > 0 ? touchesPerMeeting.toFixed(1) : '—'} />
          </div>
          <div className="mt-4">
            <span className="text-xs text-zinc-600 uppercase tracking-wider">Meeting Source by Channel</span>
            {channelMeetingBars.length > 0
              ? <MiniBarChart data={channelMeetingBars} />
              : <p className="text-xs text-zinc-700 mt-2 italic">No meeting data yet.</p>
            }
          </div>
          <div className="mt-4">
            <span className="text-xs text-zinc-600 uppercase tracking-wider">Pipeline by Best Channel</span>
            {channelPipelineBars.length > 0
              ? <MiniBarChart data={channelPipelineBars} />
              : <p className="text-xs text-zinc-700 mt-2 italic">No sequence data yet.</p>
            }
          </div>
        </div>
      </div>

      {/* Row 3 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* MODULE 5 — Pipeline & Forecast */}
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5">
          <SectionHeader icon={GitBranch} title="Pipeline & Forecast" color="bg-green-700" />
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <MetricTile
              label="Pipeline Value Sourced"
              value={fmt$(pipelineSourced)}
              highlight={pipelineSourced > 0}
            />
            <MetricTile
              label="Pipeline Coverage Ratio"
              value={coverageRatio !== null ? `${parseFloat(String(coverageRatio)).toFixed(1)}x` : '—'}
              sub="target 3-4x"
              highlight={parseFloat(String(coverageRatio)) >= 3}
            />
            <MetricTile
              label="SDR Pipeline Accepted"
              value={fmtPct(sdrAcceptedRate)}
            />
            <MetricTile
              label="Meeting-to-Opp Rate"
              value={fmtPct(meetingToOppRate)}
              sub="avg 2.9%"
            />
            <MetricTile
              label="Pipeline Velocity"
              value={pipelineVelocity !== null ? `${pipelineVelocity}d` : '—'}
            />
            <MetricTile
              label="At-Risk Deals"
              value={fmtN(atRiskDeals)}
              danger={atRiskDeals > 0}
            />
          </div>
          <div className="mt-3">
            <span className="text-xs text-zinc-600 uppercase tracking-wider">Stage Conversion Funnel</span>
            <Funnel stages={funnelStages} />
          </div>
        </div>

        {/* MODULE 6 — Revenue & Outcome */}
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5">
          <SectionHeader icon={DollarSign} title="Revenue & Outcome" color="bg-pink-700" />
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <MetricTile label="Deals Closed"       value={fmtN(dealsClosed)} highlight={dealsClosed > 0} />
            <MetricTile label="Revenue Closed"     value={fmt$(revenueClosed)} highlight={revenueClosed > 0} />
            <MetricTile
              label="Win Rate"
              value={fmtPct(winRate)}
              sub="target 20-21%"
              highlight={winRate >= 30}
            />
            <MetricTile label="Avg Deal Size"      value={fmt$(avgDealSize)} />
            <MetricTile
              label="CAC Payback"
              value={cacPayback > 0 ? `${cacPayback}mo` : '—'}
            />
            <MetricTile
              label="Forecast Variance"
              value={forecastVariance > 0 ? `${forecastVariance}%` : '—'}
              sub="target ±10%"
              danger={forecastVariance > 10}
              highlight={forecastVariance > 0 && forecastVariance <= 10}
            />
          </div>
          <div className="mt-4">
            <span className="text-xs text-zinc-600 uppercase tracking-wider">Quota Attainment by Rep</span>
            <MiniBarChart data={quotaBars} />
          </div>
          <div className="mt-4">
            <span className="text-xs text-zinc-600 uppercase tracking-wider mb-2 block">Negative Signals</span>
            <table className="w-full text-xs">
              <tbody>
                {negativeSignals.map(s => (
                  <tr key={s.label} className="border-b border-zinc-800/50">
                    <td className="py-1.5 text-zinc-500">{s.label}</td>
                    <td className={`py-1.5 text-right font-semibold ${s.value > 0 ? 'text-red-400' : 'text-zinc-600'}`}>
                      {s.value > 0 ? s.value : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

    </div>
  )
}
