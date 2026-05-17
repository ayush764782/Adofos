/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useState, useRef, useEffect } from 'react'
import { Plus, Trash2 } from 'lucide-react'

export type ColType = 'text' | 'number' | 'date' | 'select' | 'checkbox' | 'pct'

export interface ColDef {
  key: string
  label: string
  type: ColType
  options?: string[]
  width?: number
}

interface Props {
  storageKey: string
  columns: ColDef[]
  exampleRow: Record<string, any>
}

function Cell({
  value, col, onChange,
}: { value: any; col: ColDef; onChange: (v: any) => void }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const ref = useRef<HTMLInputElement | HTMLSelectElement | null>(null)

  useEffect(() => { setDraft(value) }, [value])
  useEffect(() => { if (editing) (ref.current as HTMLElement | null)?.focus() }, [editing])

  const commit = () => { setEditing(false); onChange(draft) }

  if (col.type === 'checkbox') {
    return (
      <td className="px-3 py-2 text-center">
        <input
          type="checkbox"
          checked={!!value}
          onChange={e => onChange(e.target.checked)}
          className="accent-indigo-500 w-4 h-4 cursor-pointer"
        />
      </td>
    )
  }

  if (col.type === 'select' && col.options) {
    return (
      <td className="px-2 py-1.5">
        <select
          value={value ?? ''}
          onChange={e => onChange(e.target.value)}
          className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500 cursor-pointer"
        >
          <option value="">—</option>
          {col.options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      </td>
    )
  }

  if (!editing) {
    const display = col.type === 'pct' && value ? `${value}%`
      : col.type === 'number' && value ? Number(value).toLocaleString()
      : value || ''

    return (
      <td
        className="px-3 py-2 cursor-text group/cell"
        onClick={() => { setDraft(value); setEditing(true) }}
      >
        <span className={`text-sm block truncate ${value ? 'text-zinc-200' : 'text-zinc-700'}`}>
          {display || <span className="text-zinc-700 group-hover/cell:text-zinc-600">click to edit</span>}
        </span>
      </td>
    )
  }

  return (
    <td className="px-2 py-1">
      <input
        ref={ref as React.RefObject<HTMLInputElement>}
        type={col.type === 'date' ? 'date' : col.type === 'number' || col.type === 'pct' ? 'number' : 'text'}
        value={draft ?? ''}
        onChange={e => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') { setDraft(value); setEditing(false) } }}
        className="w-full bg-zinc-800 border border-indigo-500/60 rounded px-2 py-1 text-sm text-white focus:outline-none [color-scheme:dark]"
        style={{ minWidth: col.width ? `${col.width}px` : undefined }}
      />
    </td>
  )
}

export function InlineTable({ storageKey, columns, exampleRow }: Props) {
  const [rows, setRows] = useState<Record<string, any>[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null')
      if (Array.isArray(saved) && saved.length > 0) setRows(saved)
      else setRows([{ ...exampleRow, _id: crypto.randomUUID() }])
    } catch {
      setRows([{ ...exampleRow, _id: crypto.randomUUID() }])
    }
    setLoaded(true)
  }, [storageKey, exampleRow])

  useEffect(() => {
    if (loaded) localStorage.setItem(storageKey, JSON.stringify(rows))
  }, [rows, storageKey, loaded])

  const updateCell = (rowIdx: number, key: string, value: any) => {
    setRows(prev => prev.map((r, i) => i === rowIdx ? { ...r, [key]: value } : r))
  }

  const addRow = () => {
    setRows(prev => [...prev, { _id: crypto.randomUUID() }])
  }

  const deleteRow = (idx: number) => {
    setRows(prev => prev.filter((_, i) => i !== idx))
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-800">
      <table className="w-full text-left border-collapse min-w-max">
        <thead>
          <tr className="bg-zinc-900/80 border-b border-zinc-800">
            {columns.map(col => (
              <th
                key={col.key}
                className="px-3 py-2.5 text-[10px] font-semibold text-zinc-500 uppercase tracking-wider whitespace-nowrap"
                style={{ minWidth: col.width ?? 120 }}
              >
                {col.label}
              </th>
            ))}
            <th className="px-3 py-2.5 w-8" />
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800/60">
          {rows.map((row, i) => (
            <tr key={row._id ?? i} className="hover:bg-zinc-900/30 transition-colors group">
              {columns.map(col => (
                <Cell
                  key={col.key}
                  value={row[col.key]}
                  col={col}
                  onChange={v => updateCell(i, col.key, v)}
                />
              ))}
              <td className="px-2 py-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => deleteRow(i)}
                  className="text-zinc-700 hover:text-red-400 transition-colors p-0.5"
                >
                  <Trash2 size={13} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <button
        onClick={addRow}
        className="flex items-center gap-2 px-4 py-2.5 text-sm text-zinc-600 hover:text-zinc-300 hover:bg-zinc-900/40 transition-colors w-full border-t border-zinc-800"
      >
        <Plus size={14} /> Add row
      </button>
    </div>
  )
}
