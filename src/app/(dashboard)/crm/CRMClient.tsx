'use client'

/* eslint-disable react/no-unescaped-entities */
/* eslint-disable @typescript-eslint/no-unused-vars */

import { useState, useTransition, FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { useCompanyStore } from '@/stores/company-store'
import { 
  Mail, Phone, MessageSquare, Link, Plus, AlertCircle, 
  Play, Activity, BarChart, AlertTriangle, X
} from 'lucide-react'
import { 
  createLead, updateLead, deleteLead, createConversation, 
  moveLeadStage, setNextAction 
} from '@/lib/supabase/actions'
import type { Database } from '@/lib/supabase/types'

type LeadRow = Database['public']['Tables']['leads']['Row']
export type Lead = LeadRow & {
  user_profiles?: { full_name: string | null } | { full_name: string | null }[] | null
}
export type LeadConversation = Database['public']['Tables']['lead_conversations']['Row']

interface CRMClientProps {
  initialLeads: Lead[]
  initialConversations: LeadConversation[]
  currentUserId: string
}

export function CRMClient({ initialLeads, initialConversations, currentUserId }: CRMClientProps) {
  const router = useRouter()
  const companyId = useCompanyStore((state) => state.companyId)
  
  const [isPending, startTransition] = useTransition()
  const [loadingAction, setLoadingAction] = useState<string | null>(null)
  
  const [showAddModal, setShowAddModal] = useState(false)
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [showLogModal, setShowLogModal] = useState<{show: boolean, leadId: string | null}>({show: false, leadId: null})

  // Filter leads based on selected company
  const leads = initialLeads.filter(l => l.company_id === companyId)
  const conversations = initialConversations.filter(c => leads.some(l => l.id === c.lead_id))

  // Derived Data
  const totalValue = leads.filter(l => l.stage !== 'Closed Lost').reduce((acc, lead) => acc + (lead.value || 0), 0)
  
  const todayStr = new Date().toISOString().split('T')[0]
  const todaysActions = leads.filter(l => l.next_action_date && l.next_action_date <= todayStr && l.stage !== 'Closed Won' && l.stage !== 'Closed Lost')
    .sort((a, b) => {
      const qMap: Record<string, number> = { 'Hot': 3, 'Warm': 2, 'Cold': 1 }
      const qA = qMap[a.quality || ''] || 0
      const qB = qMap[b.quality || ''] || 0
      if (qA !== qB) return qB - qA
      return (b.value || 0) - (a.value || 0)
    })

  const staleLeads = leads.filter(l => {
    if (l.stage === 'Closed Won' || l.stage === 'Closed Lost') return false
    const lastConv = conversations.find(c => c.lead_id === l.id)
    const dateToCheck = lastConv ? lastConv.touch_date : l.created_at.split('T')[0]
    const daysSince = Math.floor((new Date().getTime() - new Date(dateToCheck).getTime()) / (1000 * 3600 * 24))
    return daysSince > 14 || !l.next_action_date
  })

  // Source Performance
  const sourceStats = leads.reduce((acc: Record<string, {count: number, won: number, value: number}>, lead) => {
    const src = lead.source_channel || 'Unknown'
    if (!acc[src]) acc[src] = { count: 0, won: 0, value: 0 }
    acc[src].count++
    if (lead.stage === 'Closed Won') {
      acc[src].won++
      acc[src].value += (lead.value || 0)
    }
    return acc
  }, {})

  const handleAction = async (actionFn: (formData: FormData) => Promise<{error?: string, success?: boolean}>, formData: FormData, actionName: string, onSuccess?: () => void) => {
    setLoadingAction(actionName)
    try {
      const res = await actionFn(formData)
      if (res.error) {
        alert(res.error)
      } else {
        if (onSuccess) onSuccess()
        startTransition(() => {
          router.refresh()
        })
      }
    } catch (err) {
      alert('An unexpected error occurred')
    } finally {
      setLoadingAction(null)
    }
  }

  const handleAddLead = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!companyId) return alert("Please select a company first.")
    
    const formData = new FormData(e.currentTarget)
    formData.append('company_id', companyId)
    
    await handleAction(createLead, formData, 'addLead', () => {
      setShowAddModal(false)
    })
  }

  const handleUpdateLead = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!selectedLead) return
    const formData = new FormData(e.currentTarget)
    formData.append('lead_id', selectedLead.id)
    await handleAction(updateLead, formData, 'updateLead', () => {
      // update local selected lead optimistically so modal updates without closing
      const updatedFields = Object.fromEntries(formData.entries())
      setSelectedLead({...selectedLead, ...updatedFields} as Lead)
    })
  }

  const handleDeleteLead = async (leadId: string) => {
    if (!confirm("Are you sure you want to delete this lead?")) return
    const formData = new FormData()
    formData.append('lead_id', leadId)
    await handleAction(deleteLead, formData, 'deleteLead', () => {
      if (selectedLead?.id === leadId) {
        setShowDetailModal(false)
        setSelectedLead(null)
      }
    })
  }

  const handleLogConversation = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const leadId = showLogModal.leadId || selectedLead?.id
    if (!leadId) return
    formData.append('lead_id', leadId)

    await handleAction(createConversation, formData, 'logConv', () => {
      setShowLogModal({show: false, leadId: null})
      // Clear form
      ;(e.target as HTMLFormElement).reset()
    })
  }

  const handleSetNextAction = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!selectedLead) return
    const formData = new FormData(e.currentTarget)
    formData.append('lead_id', selectedLead.id)
    await handleAction(setNextAction, formData, 'setNextAction', () => {
      ;(e.target as HTMLFormElement).reset()
    })
  }

  const handleMoveStage = async (leadId: string, newStage: string, oldStage: string) => {
    const formData = new FormData()
    formData.append('lead_id', leadId)
    formData.append('stage', newStage)
    formData.append('old_stage', oldStage)
    await handleAction(moveLeadStage, formData, 'moveStage')
  }

  const getQualityColor = (q: string | null) => {
    if (q === 'Hot') return 'bg-red-500/20 text-red-500 border border-red-500/30'
    if (q === 'Warm') return 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/30'
    if (q === 'Cold') return 'bg-blue-500/20 text-blue-500 border border-blue-500/30'
    return 'bg-zinc-500/20 text-zinc-500 border border-zinc-500/30'
  }

  const getStageColor = (s: string) => {
    const map: Record<string, string> = {
      'New': 'bg-gray-500/20 text-gray-400',
      'Qualified': 'bg-purple-500/20 text-purple-400',
      'Demo Done': 'bg-blue-500/20 text-blue-400',
      'Proposal Sent': 'bg-yellow-500/20 text-yellow-400',
      'Negotiation': 'bg-orange-500/20 text-orange-400',
      'Closed Won': 'bg-green-500/20 text-green-400',
      'Closed Lost': 'bg-red-500/20 text-red-400',
      'Nurture': 'bg-teal-500/20 text-teal-400',
    }
    return map[s] || 'bg-gray-500/20 text-gray-400'
  }

  if (!companyId) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-zinc-400">
        <AlertCircle className="w-12 h-12 mb-4 text-zinc-500" />
        <p>Please select a company to view CRM.</p>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Agentic CRM</h1>
          <p className="text-zinc-400">Situation-aware, action-driven sales system.</p>
        </div>
        <div className="flex gap-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-3 px-5 text-right">
            <p className="text-xs text-zinc-500 uppercase tracking-wider font-semibold">Total Leads</p>
            <p className="text-xl font-bold text-white">{leads.length}</p>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-3 px-5 text-right">
            <p className="text-xs text-zinc-500 uppercase tracking-wider font-semibold">Pipeline Value</p>
            <p className="text-xl font-bold text-green-400">₹{totalValue.toLocaleString('en-IN')}</p>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-3 px-5 text-right">
            <p className="text-xs text-zinc-500 uppercase tracking-wider font-semibold">Today's Actions</p>
            <p className="text-xl font-bold text-orange-400">{todaysActions.length}</p>
          </div>
          <button 
            onClick={() => setShowAddModal(true)}
            className="bg-white text-black px-4 py-2 rounded-lg font-medium hover:bg-zinc-200 transition-colors flex items-center gap-2 h-full"
          >
            <Plus className="w-4 h-4" /> Add Lead
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Leads Table */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/50">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <Activity className="w-5 h-5 text-zinc-400" /> Active Pipeline
              </h2>
            </div>
            
            {leads.length === 0 ? (
              <div className="p-8 text-center text-zinc-500">
                No leads yet. Add your first lead to start tracking.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-zinc-900 text-zinc-400 border-b border-zinc-800">
                    <tr>
                      <th className="p-4 font-medium">Lead</th>
                      <th className="p-4 font-medium">Contact</th>
                      <th className="p-4 font-medium">Quality</th>
                      <th className="p-4 font-medium">Stage</th>
                      <th className="p-4 font-medium">Next Action</th>
                      <th className="p-4 font-medium text-right">Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800">
                    {leads.map(lead => {
                      const isOverdue = lead.next_action_date && lead.next_action_date < todayStr
                      const lastConv = conversations.find(c => c.lead_id === lead.id)
                      const dateToCheck = lastConv ? lastConv.touch_date : lead.created_at.split('T')[0]
                      const daysSince = Math.floor((new Date().getTime() - new Date(dateToCheck).getTime()) / (1000 * 3600 * 24))
                      const isStale = daysSince > 14

                      return (
                        <tr key={lead.id} className="hover:bg-zinc-800/50 transition-colors cursor-pointer group" onClick={() => { setSelectedLead(lead); setShowDetailModal(true); }}>
                          <td className="p-4">
                            <div className="font-medium text-white">{lead.name}</div>
                            <div className="text-xs text-zinc-500">{lead.title || '-'} @ {lead.company_name || '-'}</div>
                          </td>
                          <td className="p-4">
                            <div className="flex gap-2 text-zinc-400" onClick={e => e.stopPropagation()}>
                              {lead.email && <a href={`mailto:${lead.email}`} className="hover:text-white"><Mail className="w-4 h-4" /></a>}
                              {lead.phone && <a href={`tel:${lead.phone}`} className="hover:text-white"><Phone className="w-4 h-4" /></a>}
                              {lead.whatsapp && <a href={`https://wa.me/${lead.whatsapp}`} target="_blank" rel="noreferrer" className="hover:text-green-500"><MessageSquare className="w-4 h-4" /></a>}
                              {lead.linkedin_url && <a href={lead.linkedin_url} target="_blank" rel="noreferrer" className="hover:text-blue-500"><Link className="w-4 h-4" /></a>}
                            </div>
                          </td>
                          <td className="p-4">
                            <span className={`px-2 py-1 rounded-full text-[10px] uppercase tracking-wider font-bold ${getQualityColor(lead.quality)}`}>
                              {lead.quality || 'UNKNOWN'}
                            </span>
                          </td>
                          <td className="p-4">
                            <select 
                              className={`bg-transparent text-xs font-medium px-2 py-1 rounded-md border border-zinc-700 outline-none ${getStageColor(lead.stage)}`}
                              value={lead.stage}
                              onClick={e => e.stopPropagation()}
                              onChange={(e) => handleMoveStage(lead.id, e.target.value, lead.stage)}
                            >
                              {['New', 'Qualified', 'Demo Done', 'Proposal Sent', 'Negotiation', 'Closed Won', 'Closed Lost', 'Nurture'].map(s => (
                                <option key={s} value={s} className="bg-zinc-900 text-white">{s}</option>
                              ))}
                            </select>
                            {isStale && lead.stage !== 'Closed Won' && lead.stage !== 'Closed Lost' && (
                              <div className="text-[10px] text-red-500 mt-1 font-medium">{daysSince}d in stage</div>
                            )}
                          </td>
                          <td className="p-4">
                            {lead.next_action ? (
                              <div>
                                <div className={`text-sm ${isOverdue ? 'text-red-400 font-medium' : 'text-zinc-300'}`}>{lead.next_action}</div>
                                <div className={`text-xs ${isOverdue ? 'text-red-500/70' : 'text-zinc-500'}`}>{lead.next_action_date}</div>
                              </div>
                            ) : (
                              <span className="text-zinc-600 text-xs italic">No action set</span>
                            )}
                          </td>
                          <td className="p-4 text-right font-medium text-white">
                            {lead.value ? `₹${lead.value.toLocaleString('en-IN')}` : '-'}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          
          {/* Today's Actions */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-zinc-800 bg-orange-500/10">
              <h2 className="text-lg font-semibold text-orange-500 flex items-center gap-2">
                <AlertCircle className="w-5 h-5" /> Today's Actions
              </h2>
            </div>
            <div className="p-4 space-y-4">
              {todaysActions.length === 0 ? (
                <p className="text-sm text-zinc-500 text-center py-4">You're all caught up!</p>
              ) : (
                todaysActions.map(lead => (
                  <div key={lead.id} className="bg-zinc-800/50 rounded-lg p-3 border border-zinc-700/50">
                    <div className="flex justify-between items-start mb-2 cursor-pointer group" onClick={() => { setSelectedLead(lead); setShowDetailModal(true); }}>
                      <div className="font-medium text-white text-sm group-hover:text-blue-400 transition-colors">{lead.name}</div>
                      <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${getQualityColor(lead.quality)}`}>
                        {lead.quality}
                      </span>
                    </div>
                    <p className="text-xs text-orange-400 font-medium mb-3">{lead.next_action}</p>
                    <button onClick={() => setShowLogModal({show: true, leadId: lead.id})} className="w-full bg-zinc-700 hover:bg-zinc-600 text-white text-xs py-1.5 rounded transition-colors text-center">
                      Log Done
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Stale Leads Alert */}
          {staleLeads.length > 0 && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
              <div className="p-4 border-b border-zinc-800 bg-red-500/10">
                <h2 className="text-lg font-semibold text-red-500 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" /> Stale Leads
                </h2>
              </div>
              <div className="p-4 space-y-3">
                {staleLeads.slice(0, 5).map(lead => (
                  <div key={lead.id} className="flex justify-between items-center text-sm border-b border-zinc-800 pb-2 last:border-0">
                    <div>
                      <div className="text-zinc-300 font-medium cursor-pointer hover:text-blue-400" onClick={() => { setSelectedLead(lead); setShowDetailModal(true); }}>{lead.name}</div>
                      <div className="text-zinc-500 text-xs">{lead.stage}</div>
                    </div>
                    <button onClick={() => setShowLogModal({show: true, leadId: lead.id})} className="text-blue-400 hover:text-blue-300 text-xs font-medium">Check-in</button>
                  </div>
                ))}
                {staleLeads.length > 5 && <p className="text-xs text-zinc-500 text-center pt-2">+{staleLeads.length - 5} more</p>}
              </div>
            </div>
          )}

          {/* Source Performance */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-zinc-800">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <BarChart className="w-5 h-5 text-zinc-400" /> Source Performance
              </h2>
            </div>
            <div className="p-4">
              <div className="space-y-3">
                {Object.keys(sourceStats).length === 0 ? (
                  <p className="text-xs text-zinc-500 text-center">No closed deals yet. Close some leads to see source performance.</p>
                ) : (
                  Object.entries(sourceStats).map(([src, stat]) => (
                    <div key={src} className="flex justify-between items-center text-sm">
                      <span className="text-zinc-400 capitalize">{src.replace('_', ' ')}</span>
                      <div className="text-right">
                        <div className="text-white font-medium">{stat.count} leads</div>
                        {stat.won > 0 && <div className="text-green-400 text-xs">{stat.won} won (₹{stat.value.toLocaleString('en-IN')})</div>}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Add Lead Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-900 shrink-0">
              <h2 className="text-lg font-semibold text-white">Add New Lead</h2>
              <button onClick={() => setShowAddModal(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              <form id="addLeadForm" onSubmit={handleAddLead} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-300">Name *</label>
                    <input type="text" name="name" required className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-white outline-none focus:border-zinc-600" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-300">Email</label>
                    <input type="email" name="email" className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-white outline-none focus:border-zinc-600" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-300">Phone</label>
                    <input type="text" name="phone" className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-white outline-none focus:border-zinc-600" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-300">WhatsApp</label>
                    <input type="text" name="whatsapp" className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-white outline-none focus:border-zinc-600" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-300">LinkedIn URL</label>
                    <input type="url" name="linkedin_url" className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-white outline-none focus:border-zinc-600" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-300">Company Name</label>
                    <input type="text" name="company_name" className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-white outline-none focus:border-zinc-600" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-300">Title</label>
                    <input type="text" name="title" className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-white outline-none focus:border-zinc-600" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-300">Source Channel</label>
                    <select name="source_channel" className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-white outline-none focus:border-zinc-600">
                      <option value="">Select source...</option>
                      {['x', 'linkedin', 'instagram', 'youtube', 'meetup', 'blog', 'reddit', 'newsletter', 'podcast', 'community', 'referral', 'cold_email', 'cold_call', 'other'].map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-300">Quality</label>
                    <select name="quality" className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-white outline-none focus:border-zinc-600">
                      <option value="">Select quality...</option>
                      <option value="Hot">🔥 Hot</option>
                      <option value="Warm">🌡️ Warm</option>
                      <option value="Cold">❄️ Cold</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-300">Deal Value (₹)</label>
                    <input type="number" name="value" defaultValue={0} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-white outline-none focus:border-zinc-600" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-300">Quality Reason</label>
                  <input type="text" name="quality_reason" placeholder="Why is this lead hot/warm/cold?" className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-white text-sm outline-none focus:border-zinc-600" />
                </div>

                <div className="border-t border-zinc-800 pt-4">
                  <h3 className="text-sm font-semibold text-zinc-400 mb-3 uppercase tracking-wider">Situation Context</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-zinc-300">Current Pain</label>
                      <input type="text" name="current_pain" className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-white text-sm outline-none focus:border-zinc-600" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-zinc-300">Current Tools</label>
                      <input type="text" name="current_tools" className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-white text-sm outline-none focus:border-zinc-600" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-zinc-300">Decision Makers</label>
                      <input type="text" name="decision_makers" className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-white text-sm outline-none focus:border-zinc-600" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-zinc-300">Budget Signal</label>
                      <input type="text" name="budget_signal" className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-white text-sm outline-none focus:border-zinc-600" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-zinc-300">Timeline</label>
                      <input type="text" name="timeline" className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-white text-sm outline-none focus:border-zinc-600" />
                    </div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-300">Notes</label>
                  <textarea name="notes" rows={3} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-white text-sm outline-none focus:border-zinc-600"></textarea>
                </div>
              </form>
            </div>
            
            <div className="p-4 border-t border-zinc-800 bg-zinc-900 flex justify-end gap-3 shrink-0">
              <button onClick={() => setShowAddModal(false)} className="px-4 py-2 rounded-lg text-sm font-medium text-zinc-400 hover:text-white transition-colors">
                Cancel
              </button>
              <button disabled={loadingAction === 'addLead' || isPending} type="submit" form="addLeadForm" className="bg-white text-black px-4 py-2 rounded-lg text-sm font-medium hover:bg-zinc-200 transition-colors disabled:opacity-50">
                {loadingAction === 'addLead' ? 'Saving...' : 'Save Lead'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedLead && (() => {
        const leadConvs = conversations.filter(c => c.lead_id === selectedLead.id)
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-5xl overflow-hidden shadow-2xl flex flex-col max-h-[95vh]">
              <div className="p-6 border-b border-zinc-800 bg-zinc-900 shrink-0 flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h2 className="text-2xl font-bold text-white">{selectedLead.name}</h2>
                    <span className={`px-2 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${getQualityColor(selectedLead.quality)}`}>
                      {selectedLead.quality || 'UNKNOWN'}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${getStageColor(selectedLead.stage)}`}>
                      {selectedLead.stage}
                    </span>
                    {selectedLead.user_profiles && (
                      <span className="text-xs text-zinc-500 bg-zinc-800 px-2 py-1 rounded-full">
                        Owner: {Array.isArray(selectedLead.user_profiles) ? selectedLead.user_profiles[0]?.full_name : selectedLead.user_profiles.full_name}
                      </span>
                    )}
                  </div>
                  <p className="text-zinc-400 font-medium text-sm">{selectedLead.title} @ {selectedLead.company_name}</p>
                </div>
                <div className="flex items-center gap-3">
                  <button onClick={() => handleDeleteLead(selectedLead.id)} disabled={loadingAction === 'deleteLead'} className="text-red-500 hover:text-red-400 text-sm font-medium transition-colors disabled:opacity-50">
                    {loadingAction === 'deleteLead' ? 'Deleting...' : 'Delete'}
                  </button>
                  <button onClick={() => { setShowDetailModal(false); setSelectedLead(null) }} className="text-zinc-500 hover:text-white">
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6 grid grid-cols-2 gap-8 bg-zinc-950">
                
                {/* Left Column: Edit Form & Info */}
                <div className="space-y-6">
                  <form id="updateLeadForm" onSubmit={handleUpdateLead} className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider">Lead Details</h3>
                      <button disabled={loadingAction === 'updateLead' || isPending} type="submit" className="text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors disabled:opacity-50">
                        {loadingAction === 'updateLead' ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs text-zinc-500">Name</label>
                        <input type="text" name="name" defaultValue={selectedLead.name} className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm text-white" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs text-zinc-500">Email</label>
                        <input type="email" name="email" defaultValue={selectedLead.email || ''} className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm text-white" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs text-zinc-500">Phone</label>
                        <input type="text" name="phone" defaultValue={selectedLead.phone || ''} className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm text-white" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs text-zinc-500">Value (₹)</label>
                        <input type="number" name="value" defaultValue={selectedLead.value || 0} className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm text-white" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs text-zinc-500">Quality</label>
                        <select name="quality" defaultValue={selectedLead.quality || ''} className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm text-white">
                          <option value="">Select...</option>
                          <option value="Hot">Hot</option>
                          <option value="Warm">Warm</option>
                          <option value="Cold">Cold</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs text-zinc-500">Stage</label>
                        <select name="stage" defaultValue={selectedLead.stage} className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm text-white">
                          {['New', 'Qualified', 'Demo Done', 'Proposal Sent', 'Negotiation', 'Closed Won', 'Closed Lost', 'Nurture'].map(s => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 border-t border-zinc-800 pt-4">
                      <div className="space-y-1">
                        <label className="text-xs text-zinc-500">Current Pain</label>
                        <input type="text" name="current_pain" defaultValue={selectedLead.current_pain || ''} className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm text-white" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs text-zinc-500">Current Tools</label>
                        <input type="text" name="current_tools" defaultValue={selectedLead.current_tools || ''} className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm text-white" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs text-zinc-500">Timeline</label>
                        <input type="text" name="timeline" defaultValue={selectedLead.timeline || ''} className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm text-white" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs text-zinc-500">Budget</label>
                        <input type="text" name="budget_signal" defaultValue={selectedLead.budget_signal || ''} className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm text-white" />
                      </div>
                    </div>
                    
                    <div className="space-y-1 border-t border-zinc-800 pt-4">
                      <label className="text-xs text-zinc-500">Notes</label>
                      <textarea name="notes" defaultValue={selectedLead.notes || ''} rows={4} className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm text-white"></textarea>
                    </div>
                  </form>
                </div>

                {/* Right Column: Next Action & Conversations */}
                <div className="space-y-6">
                  
                  {/* Next Action Form */}
                  <div className="bg-zinc-900 border border-orange-500/30 rounded-xl p-5">
                    <h3 className="text-sm font-bold text-orange-500 uppercase tracking-wider flex items-center gap-2 mb-4">
                      <Play className="w-4 h-4" /> Next Action
                    </h3>
                    <form onSubmit={handleSetNextAction} className="space-y-3">
                      <div className="grid grid-cols-[1fr_120px] gap-2">
                        <input type="text" name="next_action" defaultValue={selectedLead.next_action || ''} placeholder="What needs to happen?" className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm text-white" />
                        <input type="date" name="next_action_date" defaultValue={selectedLead.next_action_date || ''} className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm text-white" />
                      </div>
                      <button disabled={loadingAction === 'setNextAction' || isPending} type="submit" className="w-full bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 text-xs px-3 py-2 rounded-md font-bold transition-colors border border-orange-500/20 disabled:opacity-50">
                        {loadingAction === 'setNextAction' ? 'Updating...' : 'Set Next Action'}
                      </button>
                    </form>
                  </div>

                  {/* Add Conversation */}
                  <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
                    <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-4">Log Conversation</h3>
                    <form onSubmit={handleLogConversation} className="space-y-3">
                      <div className="grid grid-cols-[100px_1fr] gap-2">
                        <select name="touch_type" className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm text-white">
                          <option value="call">Call</option>
                          <option value="email">Email</option>
                          <option value="meeting">Meeting</option>
                          <option value="whatsapp">WhatsApp</option>
                        </select>
                        <input type="date" name="touch_date" defaultValue={todayStr} className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm text-white" />
                      </div>
                      <textarea name="notes" placeholder="Notes..." rows={2} className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm text-white"></textarea>
                      <textarea name="their_response" placeholder="Their response..." rows={2} className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm text-white"></textarea>
                      <button disabled={loadingAction === 'logConv' || isPending} type="submit" className="w-full bg-zinc-800 hover:bg-zinc-700 text-white text-xs px-3 py-2 rounded-md font-medium transition-colors border border-zinc-700 disabled:opacity-50">
                        {loadingAction === 'logConv' ? 'Logging...' : 'Log Interaction'}
                      </button>
                    </form>
                  </div>

                  {/* Conversation History */}
                  <div>
                    <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-4 border-b border-zinc-800 pb-2">History</h3>
                    <div className="space-y-4 max-h-64 overflow-y-auto pr-2">
                      {leadConvs.length === 0 ? (
                        <p className="text-sm text-zinc-600 italic">No conversations logged yet.</p>
                      ) : (
                        leadConvs.map(conv => (
                          <div key={conv.id} className="relative pl-6 border-l border-zinc-800 pb-2 last:border-0">
                            <div className="absolute w-2.5 h-2.5 bg-zinc-700 rounded-full -left-[5px] top-1.5 border-2 border-zinc-950"></div>
                            <div className="flex justify-between items-center mb-1">
                              <span className="text-xs font-bold text-white uppercase tracking-wider bg-zinc-800 px-2 py-0.5 rounded">{conv.touch_type}</span>
                              <span className="text-xs text-zinc-500">{new Date(conv.touch_date).toLocaleDateString()}</span>
                            </div>
                            <div className="text-sm text-zinc-300 mt-2 bg-zinc-900/50 p-3 rounded-lg border border-zinc-800/50">
                              {conv.notes && <div className="mb-2 whitespace-pre-wrap"><span className="text-zinc-500 font-medium">Notes:</span> {conv.notes}</div>}
                              {conv.their_response && <div className="whitespace-pre-wrap"><span className="text-zinc-500 font-medium">They said:</span> <span className="italic text-zinc-400">"{conv.their_response}"</span></div>}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </div>
        )
      })()}

      {/* Log Modal (from Main View) */}
      {showLogModal.show && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-zinc-800 flex justify-between items-center">
              <h2 className="text-lg font-semibold text-white">Log Interaction</h2>
              <button onClick={() => setShowLogModal({show: false, leadId: null})} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleLogConversation} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-300">Touch Type</label>
                  <select name="touch_type" className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-white outline-none focus:border-zinc-600">
                    <option value="call">Call</option>
                    <option value="email">Email</option>
                    <option value="meeting">Meeting</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="demo">Demo</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-300">Date</label>
                  <input type="date" name="touch_date" defaultValue={todayStr} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-white outline-none focus:border-zinc-600" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Notes</label>
                <textarea name="notes" rows={3} placeholder="Showed lead routing. They asked about..." className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-white text-sm outline-none focus:border-zinc-600"></textarea>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Their Response</label>
                <textarea name="their_response" rows={2} placeholder="We use Excel. It's chaos." className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-white text-sm outline-none focus:border-zinc-600"></textarea>
              </div>
              
              <div className="border-t border-zinc-800 pt-4 mt-2">
                <h3 className="text-sm font-semibold text-zinc-400 mb-3">Update Next Action</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-300">What's next?</label>
                    <input type="text" name="next_step" placeholder="Send proposal" className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-white text-sm outline-none focus:border-zinc-600" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-300">Deadline</label>
                    <input type="date" name="next_step_date" className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-white outline-none focus:border-zinc-600" />
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setShowLogModal({show: false, leadId: null})} className="px-4 py-2 rounded-lg text-sm font-medium text-zinc-400 hover:text-white transition-colors">
                  Cancel
                </button>
                <button disabled={loadingAction === 'logConv' || isPending} type="submit" className="bg-white text-black px-4 py-2 rounded-lg text-sm font-medium hover:bg-zinc-200 transition-colors disabled:opacity-50">
                  {loadingAction === 'logConv' ? 'Saving...' : 'Save Interaction'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
