/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useState } from 'react'
import { InlineTable, ColDef } from './InlineTable'
import { ChevronDown, ChevronRight } from 'lucide-react'

// ── Rep options ───────────────────────────────────────────────────────────────

const REPS = ['Growth Lead', 'Scribe', 'Sculptor', 'Engineer']
const SEGMENTS = ['SMB', 'Mid-Market', 'Enterprise']

// ── Table definitions ─────────────────────────────────────────────────────────

const ACTIVITY_COLS: ColDef[] = [
  { key: 'date', label: 'Date', type: 'date', width: 120 },
  { key: 'rep_name', label: 'Rep Name', type: 'select', options: REPS, width: 130 },
  { key: 'calls_attempted', label: 'Calls Attempted', type: 'number', width: 130 },
  { key: 'calls_connected', label: 'Calls Connected', type: 'number', width: 130 },
  { key: 'connect_rate', label: 'Connect Rate', type: 'pct', width: 110 },
  { key: 'emails_sent', label: 'Emails Sent', type: 'number', width: 110 },
  { key: 'emails_delivered', label: 'Emails Delivered', type: 'number', width: 130 },
  { key: 'email_deliverability_rate', label: 'Deliverability Rate', type: 'pct', width: 150 },
  { key: 'email_bounce_count', label: 'Bounce Count', type: 'number', width: 120 },
  { key: 'bounce_rate', label: 'Bounce Rate', type: 'pct', width: 110 },
  { key: 'spam_complaints', label: 'Spam Complaints', type: 'number', width: 130 },
  { key: 'linkedin_dms_sent', label: 'LinkedIn DMs Sent', type: 'number', width: 140 },
  { key: 'linkedin_connection_requests', label: 'LinkedIn Conn. Req.', type: 'number', width: 150 },
  { key: 'linkedin_acceptance_rate', label: 'LinkedIn Accept. Rate', type: 'pct', width: 160 },
  { key: 'unique_icp_accounts_touched', label: 'Unique ICP Accounts', type: 'number', width: 160 },
  { key: 'list_quality_score', label: 'List Quality Score', type: 'pct', width: 140 },
  { key: 'notes', label: 'Notes', type: 'text', width: 200 },
]

const EMAIL_COLS: ColDef[] = [
  { key: 'date', label: 'Date', type: 'date', width: 120 },
  { key: 'campaign_name', label: 'Campaign Name', type: 'text', width: 200 },
  { key: 'rep_name', label: 'Rep Name', type: 'select', options: REPS, width: 130 },
  { key: 'target_segment', label: 'Target Segment', type: 'select', options: SEGMENTS, width: 140 },
  { key: 'emails_sent', label: 'Emails Sent', type: 'number', width: 110 },
  { key: 'opens', label: 'Opens', type: 'number', width: 80 },
  { key: 'open_rate', label: 'Open Rate', type: 'pct', width: 90 },
  { key: 'all_replies', label: 'All Replies', type: 'number', width: 100 },
  { key: 'reply_rate', label: 'Reply Rate', type: 'pct', width: 90 },
  { key: 'positive_replies', label: 'Positive Replies', type: 'number', width: 130 },
  { key: 'positive_reply_rate', label: 'Positive Reply Rate', type: 'pct', width: 150 },
  { key: 'negative_replies', label: 'Negative Replies', type: 'number', width: 130 },
  { key: 'opt_outs', label: 'Opt-Outs', type: 'number', width: 90 },
  { key: 'opt_out_rate', label: 'Opt-Out Rate', type: 'pct', width: 110 },
  { key: 'meetings_booked_from_email', label: 'Meetings Booked', type: 'number', width: 140 },
  { key: 'meeting_booked_rate', label: 'Meeting Booked Rate', type: 'pct', width: 160 },
  { key: 'signal_based', label: 'Signal-Based?', type: 'checkbox', width: 120 },
  { key: 'signal_based_reply_rate', label: 'Signal Reply Rate', type: 'pct', width: 150 },
  { key: 'touch_number', label: 'Touch #', type: 'number', width: 90 },
  { key: 'notes', label: 'Notes', type: 'text', width: 200 },
]

const CALLS_COLS: ColDef[] = [
  { key: 'date', label: 'Date', type: 'date', width: 120 },
  { key: 'rep_name', label: 'Rep Name', type: 'select', options: REPS, width: 130 },
  { key: 'target_segment', label: 'Target Segment', type: 'select', options: SEGMENTS, width: 140 },
  { key: 'calls_attempted', label: 'Calls Attempted', type: 'number', width: 130 },
  { key: 'calls_connected', label: 'Calls Connected', type: 'number', width: 130 },
  { key: 'connect_rate', label: 'Connect Rate', type: 'pct', width: 110 },
  { key: 'meaningful_conversations', label: 'Meaningful Convos', type: 'number', width: 150 },
  { key: 'conversation_rate', label: 'Conversation Rate', type: 'pct', width: 140 },
  { key: 'avg_call_duration', label: 'Avg Call Duration', type: 'text', width: 140 },
  { key: 'talk_share', label: 'Talk Share', type: 'pct', width: 100 },
  { key: 'objections_handled', label: 'Objections Handled', type: 'number', width: 150 },
  { key: 'objection_handling_win_rate', label: 'Objection Win Rate', type: 'pct', width: 160 },
  { key: 'meetings_booked_from_call', label: 'Meetings Booked', type: 'number', width: 140 },
  { key: 'dial_to_meeting_rate', label: 'Dial-to-Meeting Rate', type: 'pct', width: 160 },
  { key: 'best_day_time', label: 'Best Day/Time', type: 'text', width: 140 },
  { key: 'notes', label: 'Notes', type: 'text', width: 200 },
]

const LINKEDIN_COLS: ColDef[] = [
  { key: 'date', label: 'Date', type: 'date', width: 120 },
  { key: 'rep_name', label: 'Rep Name', type: 'select', options: REPS, width: 130 },
  { key: 'platform', label: 'Platform', type: 'select', options: ['LinkedIn', 'X/Twitter', 'Other'], width: 120 },
  { key: 'action_type', label: 'Action Type', type: 'select', options: ['Connection Request', 'InMail', 'DM', 'Comment on Post', 'Post Engagement'], width: 160 },
  { key: 'sent_count', label: 'Sent Count', type: 'number', width: 110 },
  { key: 'accepted_replied_count', label: 'Accepted/Replied', type: 'number', width: 140 },
  { key: 'acceptance_reply_rate', label: 'Accept/Reply Rate', type: 'pct', width: 150 },
  { key: 'conversations_started', label: 'Convos Started', type: 'number', width: 130 },
  { key: 'meetings_booked_from_social', label: 'Meetings Booked', type: 'number', width: 140 },
  { key: 'pipeline_value_influenced', label: 'Pipeline Influenced ($)', type: 'number', width: 170 },
  { key: 'notes', label: 'Notes', type: 'text', width: 200 },
]

const MEETINGS_COLS: ColDef[] = [
  { key: 'meeting_date', label: 'Meeting Date', type: 'date', width: 130 },
  { key: 'rep_name', label: 'Rep Name', type: 'select', options: REPS, width: 130 },
  { key: 'prospect_company', label: 'Prospect Company', type: 'text', width: 160 },
  { key: 'prospect_name', label: 'Prospect Name', type: 'text', width: 140 },
  { key: 'source_channel', label: 'Source Channel', type: 'select', options: ['Cold Call', 'Cold Email', 'LinkedIn', 'Social', 'Event', 'Referral', 'Multi-Channel'], width: 150 },
  { key: 'date_booked', label: 'Date Booked', type: 'date', width: 120 },
  { key: 'time_to_book', label: 'Time to Book (days)', type: 'number', width: 160 },
  { key: 'meeting_held', label: 'Meeting Held?', type: 'checkbox', width: 120 },
  { key: 'no_show', label: 'No Show?', type: 'checkbox', width: 100 },
  { key: 'qualified', label: 'Qualified?', type: 'checkbox', width: 100 },
  { key: 'opp_created', label: 'Opp Created?', type: 'checkbox', width: 120 },
  { key: 'opportunity_value', label: 'Opp Value ($)', type: 'number', width: 130 },
  { key: 'pipeline_accepted', label: 'Pipeline Accepted?', type: 'checkbox', width: 150 },
  { key: 'notes', label: 'Notes', type: 'text', width: 200 },
]

const SEQUENCES_COLS: ColDef[] = [
  { key: 'sequence_name', label: 'Sequence Name', type: 'text', width: 180 },
  { key: 'rep_name', label: 'Rep Name', type: 'select', options: REPS, width: 130 },
  { key: 'start_date', label: 'Start Date', type: 'date', width: 120 },
  { key: 'end_date', label: 'End Date', type: 'date', width: 120 },
  { key: 'total_prospects', label: 'Total Prospects', type: 'number', width: 130 },
  { key: 'channel_mix', label: 'Channel Mix', type: 'text', width: 180 },
  { key: 'total_touches', label: 'Total Touches', type: 'number', width: 120 },
  { key: 'touches_per_prospect', label: 'Touches/Prospect', type: 'number', width: 140 },
  { key: 'meetings_booked', label: 'Meetings Booked', type: 'number', width: 140 },
  { key: 'touches_per_meeting_booked', label: 'Touches/Meeting', type: 'number', width: 140 },
  { key: 'opportunities_created', label: 'Opps Created', type: 'number', width: 120 },
  { key: 'pipeline_value_generated', label: 'Pipeline Value ($)', type: 'number', width: 150 },
  { key: 'sequence_conversion_rate', label: 'Conversion Rate', type: 'pct', width: 140 },
  { key: 'best_touch_number', label: 'Best Touch #', type: 'number', width: 120 },
  { key: 'best_performing_channel', label: 'Best Channel', type: 'select', options: ['Email', 'Call', 'LinkedIn', 'Social'], width: 140 },
  { key: 'notes', label: 'Notes', type: 'text', width: 200 },
]

const PIPELINE_COLS: ColDef[] = [
  { key: 'week_starting', label: 'Week Starting', type: 'date', width: 130 },
  { key: 'total_open_pipeline', label: 'Total Open Pipeline ($)', type: 'number', width: 180 },
  { key: 'outbound_sourced_pipeline', label: 'Outbound Pipeline ($)', type: 'number', width: 180 },
  { key: 'quota_this_quarter', label: 'Quota This Quarter ($)', type: 'number', width: 180 },
  { key: 'pipeline_coverage_ratio', label: 'Coverage Ratio', type: 'number', width: 130 },
  { key: 'avg_deal_size', label: 'Avg Deal Size ($)', type: 'number', width: 140 },
  { key: 'deals_discovery', label: 'Discovery', type: 'number', width: 100 },
  { key: 'deals_demo', label: 'Demo', type: 'number', width: 80 },
  { key: 'deals_proposal', label: 'Proposal', type: 'number', width: 100 },
  { key: 'deals_negotiation', label: 'Negotiation', type: 'number', width: 110 },
  { key: 'conv_discovery_demo', label: 'Discovery→Demo %', type: 'pct', width: 150 },
  { key: 'conv_demo_proposal', label: 'Demo→Proposal %', type: 'pct', width: 150 },
  { key: 'conv_proposal_close', label: 'Proposal→Close %', type: 'pct', width: 150 },
  { key: 'pipeline_velocity', label: 'Pipeline Velocity (days)', type: 'number', width: 180 },
  { key: 'at_risk_deals', label: 'At-Risk Deals', type: 'number', width: 120 },
  { key: 'forecasted_revenue', label: 'Forecasted Revenue ($)', type: 'number', width: 180 },
  { key: 'notes', label: 'Notes', type: 'text', width: 200 },
]

const REVENUE_COLS: ColDef[] = [
  { key: 'period', label: 'Period', type: 'date', width: 120 },
  { key: 'deals_closed_won', label: 'Deals Closed Won', type: 'number', width: 150 },
  { key: 'revenue_closed', label: 'Revenue Closed ($)', type: 'number', width: 160 },
  { key: 'outbound_sourced_revenue', label: 'Outbound Revenue ($)', type: 'number', width: 170 },
  { key: 'win_rate', label: 'Win Rate', type: 'pct', width: 90 },
  { key: 'avg_deal_size', label: 'Avg Deal Size ($)', type: 'number', width: 140 },
  { key: 'quota_attainment_rep1', label: 'Attainment Rep 1', type: 'pct', width: 150 },
  { key: 'quota_attainment_rep2', label: 'Attainment Rep 2', type: 'pct', width: 150 },
  { key: 'quota_attainment_rep3', label: 'Attainment Rep 3', type: 'pct', width: 150 },
  { key: 'quota_attainment_rep4', label: 'Attainment Rep 4', type: 'pct', width: 150 },
  { key: 'team_avg_attainment', label: 'Team Avg Attainment', type: 'pct', width: 160 },
  { key: 'ramp_time_days', label: 'Ramp Time (days)', type: 'number', width: 140 },
  { key: 'forecast_variance', label: 'Forecast Variance', type: 'pct', width: 150 },
  { key: 'cac_outbound', label: 'CAC Outbound ($)', type: 'number', width: 140 },
  { key: 'cac_payback_period', label: 'CAC Payback (mo)', type: 'number', width: 150 },
  { key: 'opt_outs', label: 'Opt-Outs', type: 'number', width: 90 },
  { key: 'spam_complaints', label: 'Spam Complaints', type: 'number', width: 140 },
  { key: 'meeting_no_shows', label: 'Meeting No-Shows', type: 'number', width: 150 },
  { key: 'ghosting_after_positive_reply', label: 'Ghosting After +Reply', type: 'number', width: 170 },
  { key: 'notes', label: 'Notes', type: 'text', width: 200 },
]

// ── Example rows ──────────────────────────────────────────────────────────────

const EXAMPLES: Record<string, Record<string, any>> = {
  outbound_activity: { date: '2026-05-17', rep_name: 'Growth Lead', calls_attempted: 52, calls_connected: 6, connect_rate: 11.5, emails_sent: 80, emails_delivered: 78, email_deliverability_rate: 97.5, email_bounce_count: 2, bounce_rate: 2.5, spam_complaints: 0, linkedin_dms_sent: 15, linkedin_connection_requests: 20, linkedin_acceptance_rate: 30, unique_icp_accounts_touched: 28, list_quality_score: 88, notes: 'Example row' },
  outbound_email: { date: '2026-05-17', campaign_name: 'Q2 ICP Outreach Wave 1', rep_name: 'Growth Lead', target_segment: 'Mid-Market', emails_sent: 80, opens: 32, open_rate: 40, all_replies: 6, reply_rate: 7.5, positive_replies: 3, positive_reply_rate: 3.75, negative_replies: 2, opt_outs: 1, opt_out_rate: 1.25, meetings_booked_from_email: 1, meeting_booked_rate: 1.25, signal_based: true, signal_based_reply_rate: 18, touch_number: 1, notes: 'Example row' },
  outbound_calls: { date: '2026-05-17', rep_name: 'Growth Lead', target_segment: 'Mid-Market', calls_attempted: 52, calls_connected: 6, connect_rate: 11.5, meaningful_conversations: 4, conversation_rate: 66.7, avg_call_duration: '1m 48s', talk_share: 48, objections_handled: 3, objection_handling_win_rate: 66.7, meetings_booked_from_call: 1, dial_to_meeting_rate: 1.9, best_day_time: 'Wed 4-5 PM', notes: 'Example row' },
  outbound_linkedin: { date: '2026-05-17', rep_name: 'Growth Lead', platform: 'LinkedIn', action_type: 'DM', sent_count: 15, accepted_replied_count: 4, acceptance_reply_rate: 26.7, conversations_started: 3, meetings_booked_from_social: 0, pipeline_value_influenced: 0, notes: 'Example row' },
  outbound_meetings: { meeting_date: '2026-05-20', rep_name: 'Growth Lead', prospect_company: 'Acme Corp', prospect_name: 'Jane Smith', source_channel: 'Cold Call', date_booked: '2026-05-17', time_to_book: 3, meeting_held: true, no_show: false, qualified: true, opp_created: true, opportunity_value: 12000, pipeline_accepted: true, notes: 'Example row' },
  outbound_sequences: { sequence_name: 'Q2 Mid-Market Wave', rep_name: 'Growth Lead', start_date: '2026-05-01', end_date: '2026-05-31', total_prospects: 50, channel_mix: 'Email, Call, LinkedIn', total_touches: 250, touches_per_prospect: 5, meetings_booked: 4, touches_per_meeting_booked: 62.5, opportunities_created: 2, pipeline_value_generated: 24000, sequence_conversion_rate: 8, best_touch_number: 1, best_performing_channel: 'Call', notes: 'Example row' },
  outbound_pipeline: { week_starting: '2026-05-12', total_open_pipeline: 180000, outbound_sourced_pipeline: 120000, quota_this_quarter: 90000, pipeline_coverage_ratio: 2, avg_deal_size: 15000, deals_discovery: 4, deals_demo: 3, deals_proposal: 2, deals_negotiation: 1, conv_discovery_demo: 65, conv_demo_proposal: 45, conv_proposal_close: 35, pipeline_velocity: 42, at_risk_deals: 2, forecasted_revenue: 45000, notes: 'Example row' },
  outbound_revenue: { period: '2026-05-01', deals_closed_won: 3, revenue_closed: 42000, outbound_sourced_revenue: 30000, win_rate: 21, avg_deal_size: 14000, quota_attainment_rep1: 95, quota_attainment_rep2: 78, quota_attainment_rep3: 110, quota_attainment_rep4: 62, team_avg_attainment: 86, ramp_time_days: 90, forecast_variance: 8, cac_outbound: 3200, cac_payback_period: 7, opt_outs: 3, spam_complaints: 0, meeting_no_shows: 2, ghosting_after_positive_reply: 1, notes: 'Example row' },
}

// ── Collapsible section ───────────────────────────────────────────────────────

function TableSection({
  title, storageKey, columns, exampleRow, defaultOpen = false,
}: {
  title: string; storageKey: string; columns: ColDef[]
  exampleRow: Record<string, any>; defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className="border border-zinc-800 rounded-2xl overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-5 py-3.5 bg-zinc-900/60 hover:bg-zinc-900 transition-colors"
      >
        <span className="text-sm font-semibold text-zinc-200">{title}</span>
        {open ? <ChevronDown size={16} className="text-zinc-500" /> : <ChevronRight size={16} className="text-zinc-500" />}
      </button>
      {open && (
        <div className="p-4 bg-zinc-950/40">
          <InlineTable storageKey={storageKey} columns={columns} exampleRow={exampleRow} />
        </div>
      )}
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function OutboundDataEntryPage() {
  return (
    <div className="p-6 space-y-4 pb-12">
      <div className="mb-2">
        <h2 className="text-base font-bold text-white">Outbound Data Entry Hub</h2>
        <p className="text-sm text-zinc-500 mt-0.5">Click any cell to edit inline. Changes save automatically to local storage. Dashboard reflects your data.</p>
      </div>

      <TableSection title="1 · Daily Activity Log" storageKey="outbound_activity" columns={ACTIVITY_COLS} exampleRow={EXAMPLES.outbound_activity} defaultOpen />
      <TableSection title="2 · Email Outreach Performance" storageKey="outbound_email" columns={EMAIL_COLS} exampleRow={EXAMPLES.outbound_email} />
      <TableSection title="3 · Cold Calling Performance" storageKey="outbound_calls" columns={CALLS_COLS} exampleRow={EXAMPLES.outbound_calls} />
      <TableSection title="4 · LinkedIn & Social Outreach" storageKey="outbound_linkedin" columns={LINKEDIN_COLS} exampleRow={EXAMPLES.outbound_linkedin} />
      <TableSection title="5 · Meeting Quality Tracker" storageKey="outbound_meetings" columns={MEETINGS_COLS} exampleRow={EXAMPLES.outbound_meetings} />
      <TableSection title="6 · Multi-Channel Sequence Performance" storageKey="outbound_sequences" columns={SEQUENCES_COLS} exampleRow={EXAMPLES.outbound_sequences} />
      <TableSection title="7 · Pipeline & Forecast Tracker" storageKey="outbound_pipeline" columns={PIPELINE_COLS} exampleRow={EXAMPLES.outbound_pipeline} />
      <TableSection title="8 · Revenue & Outcome Tracker" storageKey="outbound_revenue" columns={REVENUE_COLS} exampleRow={EXAMPLES.outbound_revenue} />
    </div>
  )
}
