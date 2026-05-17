'use client'

import { useCompanyStore } from '@/stores/company-store'
import { LeadCard } from '@/components/crm/LeadCard'
import { Plus } from 'lucide-react'
import { createLead } from '@/lib/supabase/actions'
import { useRef, useState } from 'react'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function LeadListClient({ initialLeads }: { initialLeads: any[] }) {
  const { companyId } = useCompanyStore()
  const formRef = useRef<HTMLFormElement>(null)
  const [isAdding, setIsAdding] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const filteredLeads = initialLeads.filter(lead => lead.company_id === companyId)

  async function handleAddLead(formData: FormData) {
    if (!companyId) return
    formData.append('company_id', companyId)
    const res = await createLead(formData)
    if (res?.error) {
      setError(res.error)
    } else {
      setIsAdding(false)
      formRef.current?.reset()
      setError(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-white">CRM Leads</h1>
          <p className="text-sm text-gray-400 mt-1">Manage your active leads and prospects.</p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center space-x-2 bg-white text-black px-4 py-2 rounded-md font-medium hover:bg-gray-100 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Add Lead</span>
        </button>
      </div>

      {isAdding && (
        <div className="bg-surface-1 p-6 rounded-lg border border-gray-800">
          <h2 className="text-lg font-medium text-white mb-4">Add New Lead</h2>
          {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
          <form ref={formRef} action={handleAddLead} className="grid grid-cols-1 sm:grid-cols-2 gap-4" autoComplete="off">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Name</label>
              <input name="name" required autoComplete="off" data-lpignore="true" className="w-full bg-surface-0 border border-gray-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-gray-500" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Email</label>
              <input name="email" type="email" required autoComplete="off" data-lpignore="true" className="w-full bg-surface-0 border border-gray-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-gray-500" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Stage</label>
              <input name="stage" defaultValue="New" autoComplete="off" data-lpignore="true" className="w-full bg-surface-0 border border-gray-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-gray-500" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Value ($)</label>
              <input name="value" type="number" defaultValue={0} autoComplete="off" data-lpignore="true" className="w-full bg-surface-0 border border-gray-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-gray-500" />
            </div>
            <div className="sm:col-span-2 flex justify-end space-x-3 mt-2">
              <button type="button" onClick={() => setIsAdding(false)} className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 bg-white text-black text-sm font-medium rounded-md hover:bg-gray-100 transition-colors">
                Save Lead
              </button>
            </div>
          </form>
        </div>
      )}

      {!companyId ? (
        <div className="text-center py-12 bg-surface-1 rounded-lg border border-gray-800 text-gray-400">
          Please select a company to view leads.
        </div>
      ) : filteredLeads.length === 0 ? (
        <div className="text-center py-12 bg-surface-1 rounded-lg border border-gray-800 text-gray-400">
          No leads found for this company. Add one to get started.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-800 bg-surface-1">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-800 bg-surface-0/50">
                <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Name</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Email</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Stage</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Score</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Assigned To</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Value</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {filteredLeads.map(lead => (
                <LeadCard key={lead.id} lead={lead} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
