/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useState } from 'react'
import { InlineTable, ColDef } from './InlineTable'
import { ChevronDown, ChevronRight } from 'lucide-react'

// ── Table definitions ─────────────────────────────────────────────────────────

const SOCIAL_COLS: ColDef[] = [
  { key: 'date', label: 'Date', type: 'date', width: 120 },
  { key: 'platform', label: 'Platform', type: 'select', options: ['LinkedIn', 'X', 'Reddit', 'Instagram', 'YouTube'], width: 120 },
  { key: 'content_type', label: 'Content Type', type: 'select', options: ['Text Post', 'Carousel', 'Short Video', 'Long Video', 'Poll', 'Link Post'], width: 130 },
  { key: 'post_url', label: 'Post URL', type: 'text', width: 180 },
  { key: 'impressions', label: 'Impressions', type: 'number', width: 110 },
  { key: 'engagements', label: 'Engagements', type: 'number', width: 110 },
  { key: 'saves', label: 'Saves', type: 'number', width: 80 },
  { key: 'comments', label: 'Comments', type: 'number', width: 90 },
  { key: 'quality_comments', label: 'Quality Comments', type: 'number', width: 130 },
  { key: 'link_clicks', label: 'Link Clicks', type: 'number', width: 100 },
  { key: 'ctr', label: 'CTR', type: 'pct', width: 70 },
  { key: 'social_sessions', label: 'Social Sessions', type: 'number', width: 120 },
  { key: 'conversations_started', label: 'Conversations', type: 'number', width: 120 },
  { key: 'notes', label: 'Notes', type: 'text', width: 200 },
]

const BLOG_COLS: ColDef[] = [
  { key: 'blog_post_url', label: 'Blog Post URL', type: 'text', width: 200 },
  { key: 'publish_date', label: 'Publish Date', type: 'date', width: 120 },
  { key: 'organic_sessions', label: 'Organic Sessions', type: 'number', width: 130 },
  { key: 'avg_engagement_time', label: 'Avg. Engagement Time', type: 'text', width: 160 },
  { key: 'scroll_depth', label: 'Scroll Depth', type: 'pct', width: 100 },
  { key: 'engaged_session_rate', label: 'Engaged Session Rate', type: 'pct', width: 160 },
  { key: 'goal_conversion_rate', label: 'Goal Conv. Rate', type: 'pct', width: 130 },
  { key: 'primary_keyword', label: 'Primary Keyword', type: 'text', width: 150 },
  { key: 'keyword_position', label: 'Keyword Position', type: 'number', width: 130 },
  { key: 'top_3_keywords', label: 'Top 3 Keywords', type: 'text', width: 200 },
  { key: 'backlinks_gained', label: 'Backlinks Gained', type: 'number', width: 130 },
  { key: 'notes', label: 'Notes', type: 'text', width: 200 },
]

const VIDEO_COLS: ColDef[] = [
  { key: 'video_title', label: 'Video Title', type: 'text', width: 200 },
  { key: 'platform', label: 'Platform', type: 'select', options: ['YouTube', 'Instagram', 'LinkedIn', 'TikTok'], width: 120 },
  { key: 'video_type', label: 'Type', type: 'select', options: ['Short', 'Long'], width: 90 },
  { key: 'publish_date', label: 'Publish Date', type: 'date', width: 120 },
  { key: 'views', label: 'Views', type: 'number', width: 90 },
  { key: 'impressions', label: 'Impressions', type: 'number', width: 110 },
  { key: 'thumbnail_ctr', label: 'Thumbnail CTR', type: 'pct', width: 120 },
  { key: 'avg_view_duration', label: 'Avg. View Duration', type: 'text', width: 150 },
  { key: 'completion_rate', label: 'Completion Rate', type: 'pct', width: 130 },
  { key: 'watch_time_hours', label: 'Watch Time (hrs)', type: 'number', width: 130 },
  { key: 'subscribers_gained', label: 'Subs Gained', type: 'number', width: 110 },
  { key: 'cta_clicks', label: 'CTA Clicks', type: 'number', width: 100 },
  { key: 'notes', label: 'Notes', type: 'text', width: 200 },
]

const EMAIL_COLS: ColDef[] = [
  { key: 'send_date', label: 'Send Date', type: 'date', width: 120 },
  { key: 'campaign_name', label: 'Campaign Name', type: 'text', width: 180 },
  { key: 'sent', label: 'Sent', type: 'number', width: 80 },
  { key: 'delivery_rate', label: 'Delivery Rate', type: 'pct', width: 110 },
  { key: 'unique_click_rate', label: 'Unique Click Rate', type: 'pct', width: 140 },
  { key: 'ctor', label: 'CTOR', type: 'pct', width: 80 },
  { key: 'conversion_rate', label: 'Conv. Rate', type: 'pct', width: 100 },
  { key: 'unsubscribe_rate', label: 'Unsub Rate', type: 'pct', width: 100 },
  { key: 'reply_rate', label: 'Reply Rate', type: 'pct', width: 90 },
  { key: 'list_growth_rate', label: 'List Growth Rate', type: 'pct', width: 130 },
  { key: 'notes', label: 'Notes', type: 'text', width: 200 },
]

const GEO_COLS: ColDef[] = [
  { key: 'date', label: 'Date', type: 'date', width: 120 },
  { key: 'prompt_category', label: 'Prompt Category', type: 'select', options: ['Branded', 'Solution', 'Comparison'], width: 140 },
  { key: 'prompt_text', label: 'Prompt Text', type: 'text', width: 250 },
  { key: 'ai_platform', label: 'AI Platform', type: 'text', width: 200 },
  { key: 'brand_appeared', label: 'Brand Appeared?', type: 'checkbox', width: 120 },
  { key: 'citation_count', label: 'Citation Count', type: 'number', width: 120 },
  { key: 'sentiment', label: 'Sentiment', type: 'select', options: ['Positive', 'Neutral', 'Negative'], width: 110 },
  { key: 'context_quality_note', label: 'Context Quality', type: 'text', width: 200 },
  { key: 'competitor_mentioned', label: 'Competitor Mentioned', type: 'text', width: 180 },
  { key: 'ai_referral_traffic', label: 'AI Referral Traffic', type: 'number', width: 140 },
  { key: 'notes', label: 'Notes', type: 'text', width: 200 },
]

const DARK_COLS: ColDef[] = [
  { key: 'week_starting', label: 'Week Starting', type: 'date', width: 130 },
  { key: 'branded_search_volume', label: 'Branded Search Vol.', type: 'number', width: 160 },
  { key: 'direct_traffic_sessions', label: 'Direct Traffic', type: 'number', width: 120 },
  { key: 'top_how_did_you_hear', label: 'Top "How Did You Hear?"', type: 'text', width: 220 },
  { key: 'owned_community_total_members', label: 'Community Members', type: 'number', width: 160 },
  { key: 'active_members_this_week', label: 'Active Members', type: 'number', width: 130 },
  { key: 'participation_rate', label: 'Participation Rate', type: 'pct', width: 140 },
  { key: 'dark_referral_traffic', label: 'Dark Referral Traffic', type: 'number', width: 160 },
  { key: 'intent_triangulation_status', label: 'Intent Status', type: 'select', options: ['Active', 'Warning', 'Inactive'], width: 130 },
  { key: 'notes', label: 'Notes', type: 'text', width: 200 },
]

const TRUST_COLS: ColDef[] = [
  { key: 'month', label: 'Month', type: 'date', width: 120 },
  { key: 'nps_score', label: 'NPS Score', type: 'number', width: 100 },
  { key: 'brand_sentiment_positive', label: 'Sentiment Positive %', type: 'pct', width: 160 },
  { key: 'brand_sentiment_neutral', label: 'Sentiment Neutral %', type: 'pct', width: 150 },
  { key: 'brand_sentiment_negative', label: 'Sentiment Negative %', type: 'pct', width: 160 },
  { key: 'share_of_voice', label: 'Share of Voice %', type: 'pct', width: 140 },
  { key: 'new_g2_reviews', label: 'New G2 Reviews', type: 'number', width: 130 },
  { key: 'avg_g2_rating', label: 'Avg G2 Rating', type: 'number', width: 120 },
  { key: 'earned_media_citations', label: 'Earned Media', type: 'number', width: 120 },
  { key: 'repeat_visitor_rate', label: 'Repeat Visitor Rate', type: 'pct', width: 150 },
  { key: 'notes', label: 'Notes', type: 'text', width: 200 },
]

const PIPELINE_COLS: ColDef[] = [
  { key: 'period', label: 'Month/Week', type: 'date', width: 120 },
  { key: 'inbound_leads', label: 'Inbound Leads', type: 'number', width: 120 },
  { key: 'mqls', label: 'MQLs', type: 'number', width: 80 },
  { key: 'sqls', label: 'SQLs', type: 'number', width: 80 },
  { key: 'opportunities_created', label: 'Opps Created', type: 'number', width: 120 },
  { key: 'inbound_sourced_pipeline_value', label: 'Pipeline Value ($)', type: 'number', width: 150 },
  { key: 'deals_won', label: 'Deals Won', type: 'number', width: 100 },
  { key: 'inbound_revenue_attributed', label: 'Inbound Revenue ($)', type: 'number', width: 160 },
  { key: 'cac_payback_period', label: 'CAC Payback (mo)', type: 'number', width: 140 },
  { key: 'pipeline_velocity', label: 'Pipeline Velocity (d)', type: 'number', width: 150 },
  { key: 'cost_per_opportunity', label: 'CPO ($)', type: 'number', width: 90 },
  { key: 'notes', label: 'Notes', type: 'text', width: 200 },
]

const CS_COLS: ColDef[] = [
  { key: 'month', label: 'Month', type: 'date', width: 120 },
  { key: 'starting_mrr', label: 'Starting MRR ($)', type: 'number', width: 140 },
  { key: 'expansion_mrr', label: 'Expansion MRR ($)', type: 'number', width: 150 },
  { key: 'churned_mrr', label: 'Churned MRR ($)', type: 'number', width: 140 },
  { key: 'net_revenue_retention', label: 'NRR %', type: 'pct', width: 90 },
  { key: 'logo_churn_rate', label: 'Logo Churn %', type: 'pct', width: 120 },
  { key: 'new_logos', label: 'New Logos', type: 'number', width: 100 },
  { key: 'lost_logos', label: 'Lost Logos', type: 'number', width: 100 },
  { key: 'referrals', label: 'Referrals', type: 'number', width: 90 },
  { key: 'avg_customer_lifetime_value', label: 'Avg CLV ($)', type: 'number', width: 110 },
  { key: 'time_to_first_value', label: 'TTFV (days)', type: 'number', width: 110 },
  { key: 'notes', label: 'Notes', type: 'text', width: 200 },
]

// ── Example rows ──────────────────────────────────────────────────────────────

const EXAMPLES: Record<string, Record<string, any>> = {
  inbound_social: { date: '2026-05-17', platform: 'LinkedIn', content_type: 'Text Post', post_url: 'https://linkedin.com/...', impressions: 1200, engagements: 84, saves: 12, comments: 8, quality_comments: 3, link_clicks: 24, ctr: 2, social_sessions: 18, conversations_started: 2, notes: 'Example row' },
  inbound_blog: { blog_post_url: 'https://blog.example.com/post-1', publish_date: '2026-05-10', organic_sessions: 340, avg_engagement_time: '2m 14s', scroll_depth: 62, engaged_session_rate: 48, goal_conversion_rate: 3, primary_keyword: 'inbound marketing', keyword_position: 7, top_3_keywords: 'inbound marketing, content strategy, SEO', backlinks_gained: 2, notes: 'Example row' },
  inbound_video: { video_title: 'How We Got 100 Leads from LinkedIn', platform: 'YouTube', video_type: 'Long', publish_date: '2026-05-12', views: 820, impressions: 4200, thumbnail_ctr: 19, avg_view_duration: '3:45', completion_rate: 42, watch_time_hours: 51, subscribers_gained: 14, cta_clicks: 22, notes: 'Example row' },
  inbound_email: { send_date: '2026-05-15', campaign_name: 'Weekly Digest #21', sent: 1840, delivery_rate: 98, unique_click_rate: 4, ctor: 18, conversion_rate: 1, unsubscribe_rate: 0.2, reply_rate: 1.5, list_growth_rate: 0.8, notes: 'Example row' },
  inbound_geo: { date: '2026-05-17', prompt_category: 'Solution', prompt_text: 'best CRM for early-stage startups', ai_platform: 'ChatGPT, Perplexity', brand_appeared: false, citation_count: 0, sentiment: 'Neutral', context_quality_note: 'Competitor mentioned 3x', competitor_mentioned: 'HubSpot', ai_referral_traffic: 0, notes: 'Example row' },
  inbound_darkfunnel: { week_starting: '2026-05-12', branded_search_volume: 420, direct_traffic_sessions: 310, top_how_did_you_hear: 'Slack DM (34%)', owned_community_total_members: 280, active_members_this_week: 64, participation_rate: 23, dark_referral_traffic: 48, intent_triangulation_status: 'Active', notes: 'Example row' },
  inbound_trust: { month: '2026-05-01', nps_score: 62, brand_sentiment_positive: 71, brand_sentiment_neutral: 22, brand_sentiment_negative: 7, share_of_voice: 18, new_g2_reviews: 3, avg_g2_rating: 4.6, earned_media_citations: 5, repeat_visitor_rate: 34, notes: 'Example row' },
  inbound_pipeline: { period: '2026-05-01', inbound_leads: 84, mqls: 31, sqls: 12, opportunities_created: 8, inbound_sourced_pipeline_value: 48000, deals_won: 3, inbound_revenue_attributed: 18000, cac_payback_period: 7, pipeline_velocity: 38, cost_per_opportunity: 420, notes: 'Example row' },
  inbound_cs: { month: '2026-05-01', starting_mrr: 24000, expansion_mrr: 2800, churned_mrr: 600, net_revenue_retention: 109, logo_churn_rate: 2.1, new_logos: 4, lost_logos: 1, referrals: 2, avg_customer_lifetime_value: 8400, time_to_first_value: 6, notes: 'Example row' },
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

export default function DataEntryPage() {
  return (
    <div className="p-6 space-y-4 pb-12">
      <div className="mb-2">
        <h2 className="text-base font-bold text-white">Data Entry Hub</h2>
        <p className="text-sm text-zinc-500 mt-0.5">Click any cell to edit inline. Changes save automatically to local storage. Dashboard reflects your data.</p>
      </div>

      <TableSection title="1 · Social Media Post Tracker" storageKey="inbound_social" columns={SOCIAL_COLS} exampleRow={EXAMPLES.inbound_social} defaultOpen />
      <TableSection title="2 · Blog & SEO Tracker" storageKey="inbound_blog" columns={BLOG_COLS} exampleRow={EXAMPLES.inbound_blog} />
      <TableSection title="3 · Video Content Tracker" storageKey="inbound_video" columns={VIDEO_COLS} exampleRow={EXAMPLES.inbound_video} />
      <TableSection title="4 · Email & Newsletter Tracker" storageKey="inbound_email" columns={EMAIL_COLS} exampleRow={EXAMPLES.inbound_email} />
      <TableSection title="5 · AI Search Visibility Tracker (GEO)" storageKey="inbound_geo" columns={GEO_COLS} exampleRow={EXAMPLES.inbound_geo} />
      <TableSection title="6 · Dark Funnel & Community Tracker" storageKey="inbound_darkfunnel" columns={DARK_COLS} exampleRow={EXAMPLES.inbound_darkfunnel} />
      <TableSection title="7 · Trust & Authority Signals Tracker" storageKey="inbound_trust" columns={TRUST_COLS} exampleRow={EXAMPLES.inbound_trust} />
      <TableSection title="8 · Pipeline & Revenue Tracker" storageKey="inbound_pipeline" columns={PIPELINE_COLS} exampleRow={EXAMPLES.inbound_pipeline} />
      <TableSection title="9 · Customer Success & Expansion Tracker" storageKey="inbound_cs" columns={CS_COLS} exampleRow={EXAMPLES.inbound_cs} />
    </div>
  )
}
