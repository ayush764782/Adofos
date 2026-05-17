'use client'

import { useState, useRef, useTransition, useCallback, useEffect } from 'react'
import { Trash2, Check, ChevronDown, MessageSquare } from 'lucide-react'
import {
  createGoal, updateGoalProgress, updateGoalStatus,
  deleteGoal, updateGoalField
} from '@/lib/supabase/actions'
import { useCompanyStore } from '@/stores/company-store'

// ── Types ─────────────────────────────────────────────────────────────────────

export interface Goal {
  id: string
  company_id: string
  title: string
  description?: string | null
  status: string
  priority?: string | null
  progress_note?: string | null
  target_date?: string | null
  progress: number
  goal_type: string
  assigned_to?: string | null
  parent_id?: string | null
  created_at: string
}

export interface UserProfile {
  id: string
  full_name?: string | null
  email?: string
  avatar_url?: string | null
}

type Tab = 'daily' | 'weekly' | 'monthly'

const PRIORITY_STYLES: Record<string, string> = {
  high:   'text-red-300   bg-red-500/15   border border-red-500/25',
  medium: 'text-amber-300 bg-amber-500/15 border border-amber-500/25',
  low:    'text-zinc-400  bg-zinc-700/30  border border-zinc-700/40',
}

const STATUS_STYLES: Record<string, string> = {
  active:   'text-blue-300  bg-blue-500/15  border border-blue-500/25',
  achieved: 'text-green-300 bg-green-500/15 border border-green-500/25',
  archived: 'text-zinc-400  bg-zinc-700/30  border border-zinc-700/40',
}

function displayName(u?: UserProfile | null) {
  if (!u) return 'Unknown'
  return u.full_name || u.email?.split('@')[0] || 'Unknown'
}
function avatarChar(u?: UserProfile | null) {
  return displayName(u)[0]?.toUpperCase() ?? '?'
}

// ── Dropdown cell (generic) ───────────────────────────────────────────────────

function DropdownCell({
  value, options, onSave, styleMap, placeholder,
}: {
  value: string
  options: string[]
  onSave: (v: string) => void
  styleMap?: Record<string, string>
  placeholder?: string
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const h = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [open])

  const style = styleMap?.[value] ?? 'text-zinc-400 bg-zinc-800 border border-zinc-700'

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap ${style}`}
      >
        {value || placeholder || '—'} <ChevronDown size={10} />
      </button>
      {open && (
        <div className="absolute z-50 top-full left-0 mt-1 bg-zinc-900 border border-zinc-700 rounded-lg shadow-2xl min-w-[120px] overflow-hidden">
          {options.map(opt => (
            <button
              key={opt}
              onClick={() => { onSave(opt); setOpen(false) }}
              className={`w-full text-left px-3 py-2 text-sm transition-colors hover:bg-zinc-800 ${
                opt === value ? 'text-white font-semibold' : 'text-zinc-400'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Editable title ────────────────────────────────────────────────────────────

function EditableTitle({
  value, onSave, placeholder, strikethrough,
}: { value: string; onSave: (v: string) => void; placeholder?: string; strikethrough?: boolean }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)

  useEffect(() => { if (!editing) setDraft(value) }, [value, editing])

  const commit = () => {
    setEditing(false)
    const t = draft.trim()
    if (t && t !== value) onSave(t)
    else setDraft(value)
  }

  if (editing) {
    return (
      <input
        autoFocus
        value={draft}
        onChange={e => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={e => {
          if (e.key === 'Enter') commit()
          if (e.key === 'Escape') { setDraft(value); setEditing(false) }
        }}
        className="w-full bg-zinc-800 border border-zinc-600 rounded px-2 py-1 text-sm text-white focus:outline-none focus:border-zinc-400"
      />
    )
  }

  return (
    <span
      onClick={() => { setDraft(value); setEditing(true) }}
      className={`cursor-text text-sm block truncate hover:text-white transition-colors ${
        strikethrough ? 'line-through text-zinc-600' : 'text-zinc-200'
      }`}
      title={value}
    >
      {value || <span className="text-zinc-600 italic">{placeholder}</span>}
    </span>
  )
}

// ── Progress cell with partial + reason ───────────────────────────────────────

function ProgressCell({
  value, note, onChange,
}: { value: number; note?: string | null; onChange: (v: number, note?: string) => void }) {
  const [mode, setMode] = useState<'view' | 'number' | 'partial'>('view')
  const [draft, setDraft] = useState(value)
  const [reason, setReason] = useState(note ?? '')

  useEffect(() => { if (mode === 'view') { setDraft(value); setReason(note ?? '') } }, [value, note, mode])

  const commitNumber = () => {
    const clamped = Math.min(100, Math.max(0, draft))
    onChange(clamped)
    setMode('view')
  }

  const commitPartial = () => {
    onChange(draft, reason)
    setMode('view')
  }

  const barColor = value >= 100 ? 'bg-green-500' : value >= 50 ? 'bg-indigo-500' : value > 0 ? 'bg-amber-500' : 'bg-zinc-700'

  if (mode === 'partial') {
    return (
      <div className="flex flex-col gap-1.5 min-w-[180px] bg-zinc-900 border border-zinc-700 rounded-lg p-2.5 shadow-xl z-20 relative">
        <div className="flex items-center gap-2">
          <input
            autoFocus
            type="number" min={0} max={100}
            value={draft}
            onChange={e => setDraft(parseInt(e.target.value) || 0)}
            className="w-14 bg-zinc-800 border border-zinc-600 rounded px-2 py-1 text-sm text-white focus:outline-none text-center"
          />
          <span className="text-sm text-zinc-500">%</span>
        </div>
        <textarea
          value={reason}
          onChange={e => setReason(e.target.value)}
          placeholder="Why partial? (optional)"
          rows={2}
          className="w-full bg-zinc-800 border border-zinc-600 rounded px-2 py-1 text-xs text-zinc-300 placeholder:text-zinc-600 focus:outline-none resize-none"
        />
        <div className="flex gap-1.5">
          <button
            onClick={commitPartial}
            className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs rounded px-2 py-1 transition-colors"
          >
            Save
          </button>
          <button
            onClick={() => setMode('view')}
            className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 text-xs rounded px-2 py-1 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    )
  }

  if (mode === 'number') {
    return (
      <div className="flex items-center gap-2">
        <div className="flex-1 h-2 bg-zinc-800 rounded-full overflow-hidden min-w-[60px]">
          <div className={`h-full rounded-full transition-all ${barColor}`} style={{ width: `${draft}%` }} />
        </div>
        <input
          autoFocus
          type="number" min={0} max={100}
          value={draft}
          onChange={e => setDraft(parseInt(e.target.value) || 0)}
          onBlur={commitNumber}
          onKeyDown={e => { if (e.key === 'Enter') commitNumber() }}
          className="w-12 bg-zinc-800 border border-zinc-600 rounded px-1 text-sm text-white focus:outline-none text-center"
        />
      </div>
    )
  }

  // view mode
  return (
    <div className="flex items-center gap-2 group/prog">
      <div
        className="flex-1 h-2 bg-zinc-800 rounded-full overflow-hidden min-w-[60px] cursor-pointer"
        onClick={() => setMode('number')}
        title="Click to edit"
      >
        <div className={`h-full rounded-full transition-all duration-300 ${barColor}`} style={{ width: `${value}%` }} />
      </div>
      <span
        onClick={() => setMode('number')}
        className="text-sm text-zinc-400 cursor-pointer hover:text-white w-10 text-right flex-shrink-0 transition-colors"
      >
        {value}%
      </span>
      {/* Partial button */}
      <button
        onClick={() => { setDraft(value); setReason(note ?? ''); setMode('partial') }}
        className="opacity-0 group-hover/prog:opacity-100 transition-opacity text-zinc-600 hover:text-amber-400 flex-shrink-0"
        title="Set partial progress with reason"
      >
        <MessageSquare size={13} />
      </button>
      {/* Show note indicator */}
      {note && (
        <span className="text-amber-400 flex-shrink-0" title={note}>
          <MessageSquare size={12} />
        </span>
      )}
    </div>
  )
}

// ── Quick-add row ─────────────────────────────────────────────────────────────

function QuickAddRow({
  tab, companyId, currentUserId, onAdd,
}: { tab: Tab; companyId: string; currentUserId: string; onAdd: (g: Goal) => void }) {
  const [title, setTitle] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async () => {
    const t = title.trim()
    if (!t || !companyId || busy) return
    setBusy(true)
    setError('')
    setTitle('')

    const tempId = crypto.randomUUID()
    onAdd({
      id: tempId, company_id: companyId, title: t,
      status: 'active', priority: 'medium', progress: 0,
      goal_type: tab, assigned_to: currentUserId,
      created_at: new Date().toISOString(),
    })

    const fd = new FormData()
    fd.append('company_id', companyId)
    fd.append('title', t)
    fd.append('goal_type', tab)
    fd.append('status', 'active')
    fd.append('priority', 'medium')
    fd.append('assigned_to', currentUserId)

    const res = await createGoal(fd)
    setBusy(false)
    if (res?.error) {
      setError(res.error)
      // rollback optimistic entry
      onAdd({ id: tempId, company_id: '', title: '', status: '', progress: 0, goal_type: '', created_at: '' })
    }
  }

  return (
    <div className="border-b border-zinc-800/60">
      <div className="flex items-center gap-3 px-4 py-2.5 hover:bg-zinc-900/30 transition-colors">
        <span className="text-zinc-600 text-base font-light flex-shrink-0">+</span>
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') submit() }}
          placeholder={`Add ${tab} goal… press Enter`}
          disabled={busy}
          className="flex-1 bg-transparent text-sm text-zinc-300 placeholder:text-zinc-600 focus:outline-none disabled:opacity-50"
        />
        {busy && <span className="text-xs text-zinc-600 flex-shrink-0">Saving…</span>}
      </div>
      {error && <div className="px-4 pb-2 text-xs text-red-400">{error}</div>}
    </div>
  )
}

// ── Goal row ──────────────────────────────────────────────────────────────────

function GoalRow({
  goal, isOwner, tab, onUpdate, onDelete,
}: {
  goal: Goal; isOwner: boolean; tab: Tab
  onUpdate: (id: string, patch: Partial<Goal>) => void
  onDelete: (id: string) => void
}) {
  const [, startTransition] = useTransition()
  const progressTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const saveField = useCallback((field: string, value: string | number | null) => {
    onUpdate(goal.id, { [field]: value })
    startTransition(async () => {
      const fd = new FormData()
      fd.append('goal_id', goal.id)
      if (value !== null) fd.append(field, String(value))
      else fd.append(field, '')
      await updateGoalField(fd)
    })
  }, [goal.id, onUpdate])

  const saveProgress = useCallback((v: number, note?: string) => {
    onUpdate(goal.id, { progress: v, ...(note !== undefined ? { progress_note: note } : {}) })
    if (progressTimer.current) clearTimeout(progressTimer.current)
    progressTimer.current = setTimeout(async () => {
      const fd = new FormData()
      fd.append('goal_id', goal.id)
      fd.append('progress', String(v))
      if (note !== undefined) fd.append('progress_note', note)
      await updateGoalProgress(fd)
    }, 400)
  }, [goal.id, onUpdate])

  const saveStatus = useCallback((v: string) => {
    const patch: Partial<Goal> = { status: v }
    if (v === 'achieved') patch.progress = 100
    onUpdate(goal.id, patch)
    startTransition(async () => {
      const fd = new FormData()
      fd.append('goal_id', goal.id)
      fd.append('status', v)
      await updateGoalStatus(fd)
    })
  }, [goal.id, onUpdate])

  const handleDelete = () => {
    if (!confirm('Delete this goal?')) return
    onDelete(goal.id)
    startTransition(async () => {
      const fd = new FormData()
      fd.append('goal_id', goal.id)
      await deleteGoal(fd)
    })
  }

  return (
    <div className="group flex items-center gap-3 px-4 py-3 border-b border-zinc-800/60 hover:bg-zinc-900/30 transition-colors">
      {/* Check toggle */}
      <button
        disabled={!isOwner}
        onClick={() => isOwner && saveStatus(goal.status === 'achieved' ? 'active' : 'achieved')}
        className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
          goal.status === 'achieved'
            ? 'bg-green-500 border-green-500'
            : 'border-zinc-600 hover:border-zinc-400'
        } ${!isOwner ? 'cursor-default opacity-40' : 'cursor-pointer'}`}
      >
        {goal.status === 'achieved' && <Check size={11} className="text-white" strokeWidth={3} />}
      </button>

      {/* Title */}
      <div className="flex-1 min-w-0">
        {isOwner ? (
          <EditableTitle
            value={goal.title}
            onSave={v => saveField('title', v)}
            placeholder="Goal title"
            strikethrough={goal.status === 'achieved'}
          />
        ) : (
          <span className={`text-sm block truncate ${goal.status === 'achieved' ? 'line-through text-zinc-600' : 'text-zinc-300'}`}>
            {goal.title}
          </span>
        )}
      </div>

      {/* Status */}
      <div className="flex-shrink-0 w-28">
        {isOwner ? (
          <DropdownCell
            value={goal.status}
            options={['active', 'achieved', 'archived']}
            onSave={saveStatus}
            styleMap={STATUS_STYLES}
          />
        ) : (
          <span className={`px-2.5 py-1 rounded-md text-xs font-medium ${STATUS_STYLES[goal.status] ?? ''}`}>
            {goal.status}
          </span>
        )}
      </div>

      {/* Priority */}
      <div className="flex-shrink-0 w-24">
        {isOwner ? (
          <DropdownCell
            value={goal.priority ?? 'medium'}
            options={['high', 'medium', 'low']}
            onSave={v => saveField('priority', v)}
            styleMap={PRIORITY_STYLES}
          />
        ) : (
          <span className={`px-2.5 py-1 rounded-md text-xs font-medium ${PRIORITY_STYLES[goal.priority ?? 'medium'] ?? ''}`}>
            {goal.priority ?? 'medium'}
          </span>
        )}
      </div>

      {/* Progress */}
      <div className="flex-shrink-0 w-44">
        {isOwner ? (
          <ProgressCell value={goal.progress} note={goal.progress_note} onChange={saveProgress} />
        ) : (
          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 bg-zinc-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${goal.progress >= 100 ? 'bg-green-500' : goal.progress >= 50 ? 'bg-indigo-500' : goal.progress > 0 ? 'bg-amber-500' : 'bg-zinc-700'}`}
                style={{ width: `${goal.progress}%` }}
              />
            </div>
            <span className="text-sm text-zinc-500 w-10 text-right flex-shrink-0">{goal.progress}%</span>
            {goal.progress_note && (
              <span className="text-amber-400 flex-shrink-0" title={goal.progress_note}>
                <MessageSquare size={12} />
              </span>
            )}
          </div>
        )}
      </div>

      {/* Due date — weekly/monthly only */}
      {tab !== 'daily' && (
        <div className="flex-shrink-0 w-28">
          {isOwner ? (
            <input
              type="date"
              value={goal.target_date ?? ''}
              onChange={e => saveField('target_date', e.target.value || null)}
              className="w-full bg-transparent text-sm text-zinc-500 focus:outline-none focus:text-zinc-300 [color-scheme:dark] cursor-pointer"
            />
          ) : (
            <span className="text-sm text-zinc-500">
              {goal.target_date ? new Date(goal.target_date).toLocaleDateString() : '—'}
            </span>
          )}
        </div>
      )}

      {/* Delete */}
      <div className="flex-shrink-0 w-6 opacity-0 group-hover:opacity-100 transition-opacity">
        {isOwner && (
          <button onClick={handleDelete} className="text-zinc-600 hover:text-red-400 transition-colors p-0.5">
            <Trash2 size={14} />
          </button>
        )}
      </div>
    </div>
  )
}

// ── Column headers ────────────────────────────────────────────────────────────

function ColHeaders({ tab }: { tab: Tab }) {
  return (
    <div className="flex items-center gap-3 px-4 py-2 border-b border-zinc-800 bg-zinc-950/50">
      <div className="w-5 flex-shrink-0" />
      <div className="flex-1 text-xs uppercase tracking-wider text-zinc-600 font-medium">Goal</div>
      <div className="w-28 flex-shrink-0 text-xs uppercase tracking-wider text-zinc-600 font-medium">Status</div>
      <div className="w-24 flex-shrink-0 text-xs uppercase tracking-wider text-zinc-600 font-medium">Priority</div>
      <div className="w-44 flex-shrink-0 text-xs uppercase tracking-wider text-zinc-600 font-medium">Progress</div>
      {tab !== 'daily' && <div className="w-28 flex-shrink-0 text-xs uppercase tracking-wider text-zinc-600 font-medium">Due Date</div>}
      <div className="w-6 flex-shrink-0" />
    </div>
  )
}

function SectionLabel({ label, count }: { label: string; count: number }) {
  return (
    <div className="flex items-center gap-2.5 px-4 py-2.5 bg-zinc-900/70 border-b border-zinc-800 sticky top-0 z-10">
      <span className="text-sm font-semibold text-zinc-300 uppercase tracking-wide">{label}</span>
      <span className="text-xs text-zinc-600 bg-zinc-800 px-1.5 py-0.5 rounded">{count}</span>
    </div>
  )
}

// ── Main workspace ────────────────────────────────────────────────────────────

export function GoalsWorkspace({
  initialGoals, companyUsers, currentUserId,
}: {
  initialGoals: Goal[]
  companyUsers: UserProfile[]
  currentUserId: string
}) {
  const [tab, setTab] = useState<Tab>('daily')
  const { companyId } = useCompanyStore()
  const [goals, setGoals] = useState<Goal[]>(initialGoals)

  const handleAdd = useCallback((g: Goal) => {
    if (!g.title) { setGoals(prev => prev.filter(x => x.id !== g.id)); return }
    setGoals(prev => [g, ...prev])
  }, [])

  const handleUpdate = useCallback((id: string, patch: Partial<Goal>) => {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, ...patch } : g))
  }, [])

  const handleDelete = useCallback((id: string) => {
    setGoals(prev => prev.filter(g => g.id !== id))
  }, [])

  const filtered = goals.filter(g =>
    (!companyId || g.company_id === companyId) && g.goal_type === tab
  )

  const myGoals = filtered.filter(g => g.assigned_to === currentUserId)
  const teamGoals = filtered.filter(g => g.assigned_to !== currentUserId)

  const byUser = new Map<string, Goal[]>()
  teamGoals.forEach(g => {
    const uid = g.assigned_to ?? 'unassigned'
    byUser.set(uid, [...(byUser.get(uid) ?? []), g])
  })

  const userMap = new Map(companyUsers.map(u => [u.id, u]))

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800 flex-shrink-0">
        <h1 className="text-lg font-bold text-white tracking-tight">Goals</h1>
        <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 rounded-lg p-1">
          {(['daily', 'weekly', 'monthly'] as Tab[]).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-1.5 text-sm font-medium rounded-md capitalize transition-all ${
                tab === t ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-auto min-h-0">
        {/* My Goals */}
        <div>
          <SectionLabel label="My Goals" count={myGoals.length} />
          <ColHeaders tab={tab} />
          {companyId ? (
            <QuickAddRow tab={tab} companyId={companyId} currentUserId={currentUserId} onAdd={handleAdd} />
          ) : (
            <div className="px-4 py-4 text-sm text-zinc-600">Select a company to add goals.</div>
          )}
          {myGoals.length === 0 ? (
            <div className="px-4 py-5 text-sm text-zinc-600 italic">
              {companyId ? `No ${tab} goals yet — type above and press Enter.` : ''}
            </div>
          ) : (
            myGoals.map(g => (
              <GoalRow key={g.id} goal={g} isOwner tab={tab} onUpdate={handleUpdate} onDelete={handleDelete} />
            ))
          )}
        </div>

        {/* Team Goals */}
        {byUser.size > 0 && (
          <div className="border-t border-zinc-800 mt-2">
            <SectionLabel label="Team Goals" count={teamGoals.length} />
            {Array.from(byUser.entries()).map(([uid, userGoals]) => {
              const profile = userMap.get(uid)
              return (
                <div key={uid}>
                  <div className="flex items-center gap-2.5 px-4 py-2 bg-zinc-900/40 border-b border-zinc-800/60">
                    <div className="w-6 h-6 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-xs text-zinc-400 flex-shrink-0 font-medium">
                      {avatarChar(profile)}
                    </div>
                    <span className="text-sm text-zinc-400 font-medium">{displayName(profile)}</span>
                    <span className="text-xs text-zinc-600">{userGoals.length} goal{userGoals.length !== 1 ? 's' : ''}</span>
                  </div>
                  <ColHeaders tab={tab} />
                  {userGoals.map(g => (
                    <GoalRow key={g.id} goal={g} isOwner={false} tab={tab} onUpdate={handleUpdate} onDelete={handleDelete} />
                  ))}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
