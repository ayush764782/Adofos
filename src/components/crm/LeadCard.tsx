'use client'

import { Edit2, Trash2 } from 'lucide-react'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function LeadCard({ lead }: { lead: any }) {
  return (
    <tr className="border-b border-gray-800 hover:bg-surface-1 transition-colors">
      <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-white">{lead.name}</td>
      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-400">{lead.email}</td>
      <td className="px-4 py-4 whitespace-nowrap text-sm">
        <span className="inline-flex items-center rounded-md bg-blue-500/10 px-2 py-1 text-xs font-medium text-blue-400 ring-1 ring-inset ring-blue-500/20">
          {lead.stage}
        </span>
      </td>
      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-400">{lead.score}</td>
      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-400">{lead.assigned_to || 'Unassigned'}</td>
      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-400">${lead.value?.toLocaleString() || 0}</td>
      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-400 text-right">
        <button className="text-gray-500 hover:text-white mr-3 transition-colors" title="Edit">
          <Edit2 className="h-4 w-4" />
        </button>
        <button className="text-gray-500 hover:text-red-500 transition-colors" title="Delete">
          <Trash2 className="h-4 w-4" />
        </button>
      </td>
    </tr>
  )
}
