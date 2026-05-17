/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useEffect, useState, useRef, useCallback } from 'react'
import { ExternalLink, ChevronDown, Save } from 'lucide-react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useCompanyStore } from '@/stores/company-store'

// ── Types ─────────────────────────────────────────────────────────────────────

interface UserProfile {
  id: string
  full_name: string | null
  email: string
  avatar_url: string | null
}

interface ActivityRow {
  id?: string
  user_id: string
  activity_date: string
  posts_published: number
  blog_sessions: number
  email_sends: number
  total_engagements: number
  calls_made: number
  emails_sent: number
  linkedin_dms: number
  meetings_booked: number
  pipeline_value: number
  notes: string
}

const EMPTY_ACTIVITY = (userId: string): ActivityRow => ({
  user_id: userId,
  activity_date: new Date().toISOString().split('T')[0],
  posts_published: 0, blog_sessions: 0, email_sends: 0, total_engagements: 0,
  calls_made: 0, emails_sent: 0, linkedin_dms: 0, meetings_booked: 0,
  pipeline_value: 0, notes: '',
})

// ── Helpers ───────────────────────────────────────────────────────────────────

function displayName(u: UserProfile) {
  return u.full_name || u.email.split('@')[0]
}
function avatarChar(u: UserProfile) {
  return displayName(u)[0]?.toUpperCase() ?? '?'
}
function fmtN(n: number) { return n > 0 ? n.toLocaleString() : '—' }
function fmt$(n: number) { return n > 0 ? `$${n.toLocaleString()}` : '—' }

// ── UI primitives ─────────────────────────────────────────────────────────────

function Stat({ label, value, good, bad }: {
  label: string; value: string; good?: boolean; bad?: boolean
}) {
  return (
    <div className={`rounded-xl border p-3 flex flex-col gap-1 ${
      bad ? 'border-red-500/25 bg-red-500/5' :
      good ? 'border-green-500/25 bg-green-500/5' :
      'border-zinc-800 bg-zinc-900/50'
    }`}>
      <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-medium leading-tight">{label}</span>
      <span className={`text-lg font-bold leading-tight ${bad ? 'text-red-300' : good ? 'text-green-300' : 'text-white'}`}>{value}</span>
    </div>
  )
}

function MiniBar({ data }: { data: { label: string; value: number; color?: string }[] }) {
  const max = Math.max(...data.map(d => d.value), 1)
  return (
    <div className="flex items-end gap-1.5 h-10">
      {data.map(d => (
        <div key={d.label} className="flex flex-col items-center gap-0.5 flex-1">
          <div
            className="w-full rounded-t-sm"
            style={{
              height: `${(d.value / max) * 28}px`,
              minHeight: d.value > 0 ? '3px' : '0',
              background: d.color ?? '#6366f1',
              opacity: 0.75,
            }}
          />
          <span className="text-[8px] text-zinc-600 truncate w-full text-center">{d.label}</span>
        </div>
      ))}
    </div>
  )
}

// ── Inline number field ───────────────────────────────────────────────────────

function NumField({ label, value, onChange }: {
  label: string; value: number; onChange: (v: number) => void
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(String(value))

  useEffect(() => { if (!editing) setDraft(String(value)) }, [value, editing])

  const commit = () => {
    setEditing(false)
    onChange(parseInt(draft) || 0)
  }

  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[9px] text-zinc-600 uppercase tracking-wider">{label}</span>
      {editing ? (
        <input
          autoFocus
          type="number"
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={e => { if (e.key === 'Enter') commit() }}
          className="w-full bg-zinc-800 border border-indigo-500/50 rounded px-2 py-1 text-sm text-white focus:outline-none"
        />
      ) : (
        <span
          onClick={() => { setDraft(String(value)); setEditing(true) }}
          className="text-sm font-semibold text-zinc-200 cursor-pointer hover:text-white px-1 py-0.5 rounded hover:bg-zinc-800 transition-colors"
        >
          {value > 0 ? value.toLocaleString() : <span className="text-zinc-700 font-normal">0</span>}
        </span>
      )}
    </div>
  )
}

// ── My Activity Card ──────────────────────────────────────────────────────────

function MyActivityCard({ activity, onUpdate, saving }: {
  activity: ActivityRow
  onUpdate: (patch: Partial<ActivityRow>) => void
  saving: boolean
}) {
  const inboundBars = [
    { label: 'Posts', value: activity.posts_published, color: '#6366f1' },
    { label: 'Sessions', value: activity.blog_sessions, color: '#8b5cf6' },
    { label: 'Emails', value: activity.email_sends, color: '#06b6d4' },
    { label: 'Engagements', value: activity.total_engagements, color: '#f59e0b' },
  ]
  const outboundBars = [
    { label: 'Calls', value: activity.calls_made, color: '#6366f1' },
    { label: 'Emails', value: activity.emails_sent, color: '#8b5cf6' },
    { label: 'LinkedIn', value: activity.linkedin_dms, color: '#06b6d4' },
    { label: 'Meetings', value: activity.meetings_booked, color: '#22c55e' },
  ]

  return (
    <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Today&apos;s Activity</span>
        <div className="flex items-center gap-2">
          {saving && <span className="flex items-center gap-1 text-[10px] text-zinc-600"><Save size={10} /> Saving…</span>}
          <span className="text-[10px] text-zinc-700">{activity.activity_date}</span>
        </div>
      </div>

      {/* Inbound */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] text-indigo-400 uppercase tracking-wider font-medium">Inbound</span>
          <Link href="/marketing/inbound/data-entry" className="flex items-center gap-1 text-[10px] text-zinc-600 hover:text-zinc-400">
            Detailed Data <ExternalLink size={9} />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
          <NumField label="Posts Published" value={activity.posts_published} onChange={v => onUpdate({ posts_published: v })} />
          <NumField label="Blog Sessions" value={activity.blog_sessions} onChange={v => onUpdate({ blog_sessions: v })} />
          <NumField label="Email Sends" value={activity.email_sends} onChange={v => onUpdate({ email_sends: v })} />
          <NumField label="Engagements" value={activity.total_engagements} onChange={v => onUpdate({ total_engagements: v })} />
        </div>
        <MiniBar data={inboundBars} />
      </div>

      {/* Outbound */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] text-violet-400 uppercase tracking-wider font-medium">Outbound</span>
          <Link href="/marketing/outbound/data-entry" className="flex items-center gap-1 text-[10px] text-zinc-600 hover:text-zinc-400">
            Detailed Data <ExternalLink size={9} />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
          <NumField label="Calls Made" value={activity.calls_made} onChange={v => onUpdate({ calls_made: v })} />
          <NumField label="Emails Sent" value={activity.emails_sent} onChange={v => onUpdate({ emails_sent: v })} />
          <NumField label="LinkedIn DMs" value={activity.linkedin_dms} onChange={v => onUpdate({ linkedin_dms: v })} />
          <NumField label="Meetings Booked" value={activity.meetings_booked} onChange={v => onUpdate({ meetings_booked: v })} />
        </div>
        <MiniBar data={outboundBars} />
      </div>

      {/* Pipeline + Notes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <span className="text-[10px] text-zinc-600 uppercase tracking-wider block mb-1">Pipeline Value ($)</span>
          <NumField label="" value={activity.pipeline_value} onChange={v => onUpdate({ pipeline_value: v })} />
        </div>
        <div>
          <span className="text-[10px] text-zinc-600 uppercase tracking-wider block mb-1">Notes / Wins / Blockers</span>
          <textarea
            value={activity.notes}
            onChange={e => onUpdate({ notes: e.target.value })}
            placeholder="What happened today?"
            rows={3}
            className="w-full bg-zinc-900/60 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-300 placeholder:text-zinc-700 focus:outline-none focus:border-zinc-600 resize-none"
          />
        </div>
      </div>
    </div>
  )
}

// ── Team member row ───────────────────────────────────────────────────────────

function TeamMemberRow({ member, activity }: { member: UserProfile; activity: ActivityRow | null }) {
  const [open, setOpen] = useState(false)
  const a = activity

  const totalInbound = (a?.posts_published ?? 0) + (a?.total_engagements ?? 0)
  const totalOutbound = (a?.calls_made ?? 0) + (a?.emails_sent ?? 0) + (a?.linkedin_dms ?? 0)

  return (
    <div className="border border-zinc-800/60 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-zinc-900/40 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-xs text-zinc-400 font-semibold flex-shrink-0">
            {avatarChar(member)}
          </div>
          <div className="text-left">
            <span className="text-sm font-medium text-zinc-200 block">{displayName(member)}</span>
            <span className="text-[10px] text-zinc-600">{member.email}</span>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs text-zinc-500">
          {a ? (
            <>
              <span className="text-indigo-400">{totalInbound > 0 ? `${totalInbound} inbound` : '—'}</span>
              <span className="text-violet-400">{totalOutbound > 0 ? `${totalOutbound} outbound` : '—'}</span>
              <span className={a.meetings_booked > 0 ? 'text-green-400' : ''}>{a.meetings_booked > 0 ? `${a.meetings_booked} mtgs` : '—'}</span>
              <span className={a.pipeline_value > 0 ? 'text-green-400' : ''}>{a.pipeline_value > 0 ? fmt$(a.pipeline_value) : '—'}</span>
            </>
          ) : (
            <span className="text-zinc-700 italic text-[10px]">No activity today</span>
          )}
          <ChevronDown size={14} className={`text-zinc-600 transition-transform ${open ? 'rotate-180' : ''}`} />
        </div>
      </button>

      {open && (
        <div className="px-4 pb-4 pt-2 border-t border-zinc-800/60">
          {a ? (
            <>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mb-3">
                <Stat label="Posts" value={fmtN(a.posts_published)} />
                <Stat label="Calls" value={fmtN(a.calls_made)} />
                <Stat label="Emails" value={fmtN(a.emails_sent)} />
                <Stat label="Meetings" value={fmtN(a.meetings_booked)} good={a.meetings_booked > 0} />
                <Stat label="Pipeline" value={fmt$(a.pipeline_value)} good={a.pipeline_value > 0} />
              </div>
              {a.notes && (
                <div className="bg-zinc-900/60 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-400 mt-2">
                  <span className="text-[10px] text-zinc-600 uppercase tracking-wider block mb-1">Notes</span>
                  {a.notes}
                </div>
              )}
            </>
          ) : (
            <p className="text-sm text-zinc-700 italic py-2">No activity logged today.</p>
          )}
        </div>
      )}
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function MarketingOverview() {
  const { companyId } = useCompanyStore()
  const supabase = createClient()

  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null)
  const [teamMembers, setTeamMembers] = useState<UserProfile[]>([])
  const [myActivity, setMyActivity] = useState<ActivityRow | null>(null)
  const [teamActivity, setTeamActivity] = useState<ActivityRow[]>([])
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const today = new Date().toISOString().split('T')[0]

  useEffect(() => {
    if (!companyId) return

    async function load() {
      setLoading(true)

      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setLoading(false); return }

      // Current user profile
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('id, full_name, email, avatar_url')
        .eq('id', user.id)
        .single()

      if (profile) setCurrentUser(profile as UserProfile)

      // All team members in this company
      const { data: members } = await supabase
        .from('user_companies')
        .select('user_id, user_profiles(id, full_name, email, avatar_url)')
        .eq('company_id', companyId as string)

      const profiles: UserProfile[] = []
      members?.forEach((m: any) => {
        if (m.user_profiles) profiles.push(m.user_profiles as UserProfile)
      })
      setTeamMembers(profiles)

      // Today's activity for all team members
      const { data: activities } = await supabase
        .from('marketing_activity')
        .select('*')
        .eq('company_id', companyId as string)
        .eq('activity_date', today)

      if (activities) {
        setTeamActivity(activities as ActivityRow[])
        const mine = activities.find((a: any) => a.user_id === user.id)
        setMyActivity(mine ? (mine as ActivityRow) : EMPTY_ACTIVITY(user.id))
      } else {
        if (profile) setMyActivity(EMPTY_ACTIVITY(profile.id))
      }

      setLoading(false)
    }

    load()
  }, [companyId]) // eslint-disable-line react-hooks/exhaustive-deps

  const saveActivity = useCallback(async (activity: ActivityRow) => {
    if (!companyId || !activity.user_id) return
    setSaving(true)

    await supabase
      .from('marketing_activity')
      .upsert({
        company_id: companyId as string,
        user_id: activity.user_id,
        activity_date: activity.activity_date,
        posts_published: activity.posts_published,
        blog_sessions: activity.blog_sessions,
        email_sends: activity.email_sends,
        total_engagements: activity.total_engagements,
        calls_made: activity.calls_made,
        emails_sent: activity.emails_sent,
        linkedin_dms: activity.linkedin_dms,
        meetings_booked: activity.meetings_booked,
        pipeline_value: activity.pipeline_value,
        notes: activity.notes,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'company_id,user_id,activity_date' })

    setSaving(false)
  }, [companyId, supabase])

  const handleUpdate = useCallback((patch: Partial<ActivityRow>) => {
    setMyActivity(prev => {
      if (!prev) return prev
      const updated = { ...prev, ...patch }
      if (saveTimer.current) clearTimeout(saveTimer.current)
      saveTimer.current = setTimeout(() => saveActivity(updated), 800)
      return updated
    })
  }, [saveActivity])

  // Team totals
  const teamTotals = {
    posts: teamActivity.reduce((a, r) => a + (r.posts_published ?? 0), 0),
    calls: teamActivity.reduce((a, r) => a + (r.calls_made ?? 0), 0),
    emails: teamActivity.reduce((a, r) => a + (r.emails_sent ?? 0), 0),
    meetings: teamActivity.reduce((a, r) => a + (r.meetings_booked ?? 0), 0),
    pipeline: teamActivity.reduce((a, r) => a + (r.pipeline_value ?? 0), 0),
  }

  const teamBars = teamMembers.map((m, i) => {
    const a = teamActivity.find(r => r.user_id === m.id)
    const colors = ['#6366f1', '#8b5cf6', '#06b6d4', '#f59e0b', '#22c55e', '#ef4444']
    return {
      label: displayName(m).split(' ')[0],
      value: (a?.calls_made ?? 0) + (a?.emails_sent ?? 0) + (a?.posts_published ?? 0),
      color: colors[i % colors.length],
    }
  })

  if (!companyId) {
    return (
      <div className="flex items-center justify-center h-full text-zinc-600 text-sm">
        Select a company to view marketing overview.
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-zinc-600 text-sm">
        Loading…
      </div>
    )
  }

  return (
    <div className="p-6 space-y-8 pb-12 overflow-auto h-full">

      {/* ── MY MARKETING ─────────────────────────────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-white">My Marketing</h2>
            {currentUser && (
              <span className="text-xs text-zinc-600">{displayName(currentUser)} · {today}</span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <Link href="/marketing/inbound/dashboard" className="text-xs text-zinc-600 hover:text-zinc-400 flex items-center gap-1">
              Inbound <ExternalLink size={10} />
            </Link>
            <Link href="/marketing/outbound/dashboard" className="text-xs text-zinc-600 hover:text-zinc-400 flex items-center gap-1">
              Outbound <ExternalLink size={10} />
            </Link>
          </div>
        </div>

        {myActivity && (
          <MyActivityCard activity={myActivity} onUpdate={handleUpdate} saving={saving} />
        )}
      </div>

      {/* ── TEAM MARKETING ───────────────────────────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-white">Team Marketing</h2>
          <span className="text-xs text-zinc-600">{teamMembers.length} members · today</span>
        </div>

        {/* Team summary tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-4">
          <Stat label="Team Posts" value={fmtN(teamTotals.posts)} />
          <Stat label="Team Calls" value={fmtN(teamTotals.calls)} />
          <Stat label="Team Emails" value={fmtN(teamTotals.emails)} />
          <Stat label="Team Meetings" value={fmtN(teamTotals.meetings)} good={teamTotals.meetings > 0} />
          <Stat label="Team Pipeline" value={fmt$(teamTotals.pipeline)} good={teamTotals.pipeline > 0} />
        </div>

        {/* Team activity bar */}
        {teamBars.some(b => b.value > 0) && (
          <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-4 mb-4">
            <span className="text-[10px] text-zinc-600 uppercase tracking-wider block mb-2">Activity by Member (today)</span>
            <MiniBar data={teamBars} />
          </div>
        )}

        {/* Per-member rows */}
        <div className="space-y-2">
          {teamMembers.map(member => (
            <TeamMemberRow
              key={member.id}
              member={member}
              activity={teamActivity.find(a => a.user_id === member.id) ?? null}
            />
          ))}
          {teamMembers.length === 0 && (
            <div className="text-sm text-zinc-700 italic py-4 text-center">
              No team members found for this company.
            </div>
          )}
        </div>
      </div>

    </div>
  )
}
