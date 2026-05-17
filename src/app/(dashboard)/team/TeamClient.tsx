'use client'

import { useCompanyStore } from '@/stores/company-store'
import { inviteUser, assignUserToCompany, removeUserFromCompany } from '@/lib/supabase/actions'
import { useState, useRef, useMemo, useEffect } from 'react'
import { Mail, Link as LinkIcon, UserPlus, Filter, X } from 'lucide-react'
import { Database } from '@/lib/supabase/types'

type UserProfile = Database['public']['Tables']['user_profiles']['Row']
type GroupedUser = {
  id: string;
  full_name: string | null;
  email: string;
  avatar_url: string | null;
  memberships: { company_id: string; company_name: string; role: string }[];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function TeamClient({ allProfiles, allCompanyLinks, currentUserId }: { allProfiles: UserProfile[], allCompanyLinks: any[], currentUserId: string }) {
  const { companyId, companies } = useCompanyStore()
  
  const [isInviting, setIsInviting] = useState(false)
  const [isAssigning, setIsAssigning] = useState(false)
  
  const [inviteError, setInviteError] = useState<string | null>(null)
  const [assignError, setAssignError] = useState<string | null>(null)
  
  const inviteFormRef = useRef<HTMLFormElement>(null)
  const assignFormRef = useRef<HTMLFormElement>(null)

  const currentUserRoles = allCompanyLinks.filter(m => m.user_id === currentUserId)
  const isPrivileged = currentUserRoles.some(m => ['admin', 'owner'].includes(m.role))

  const [selectedFilter, setSelectedFilter] = useState<string>(
    isPrivileged ? 'ALL' : (companyId || companies[0]?.id || 'ALL')
  )

  useEffect(() => {
    if (!isPrivileged && selectedFilter === 'ALL' && companies.length > 0) {
      setSelectedFilter(companyId || companies[0].id)
    }
  }, [isPrivileged, selectedFilter, companyId, companies])

  const groupedUsers = useMemo(() => {
    const map = new Map<string, GroupedUser>()
    allProfiles.forEach(u => {
      map.set(u.id, {
        id: u.id,
        full_name: u.full_name || (u.email ? u.email.split('@')[0] : 'Unnamed User'),
        email: u.email,
        avatar_url: u.avatar_url,
        memberships: []
      })
    })

    allCompanyLinks.forEach(m => {
      const u = map.get(m.user_id)
      if (u) {
        const cName = companies.find(c => c.id === m.company_id)?.name || 'Unknown Company'
        u.memberships.push({ company_id: m.company_id, company_name: cName, role: m.role })
      }
    })
    
    return Array.from(map.values())
  }, [allProfiles, allCompanyLinks, companies])

  const displayedUsers = useMemo(() => {
    if (selectedFilter === 'ALL') {
      return groupedUsers;
    }
    return groupedUsers.filter(u => u.memberships.some(m => m.company_id === selectedFilter));
  }, [groupedUsers, selectedFilter])

  async function handleInvite(formData: FormData) {
    const res = await inviteUser(formData)
    if (res?.error) {
      setInviteError(res.error)
    } else {
      setIsInviting(false)
      inviteFormRef.current?.reset()
      setInviteError(null)
      alert('User invited successfully!')
    }
  }

  async function handleAssign(formData: FormData) {
    const targetCompanyId = formData.get('company_id') as string;
    if (!targetCompanyId) {
      setAssignError("Please select a specific company to assign to.")
      return
    }
    const res = await assignUserToCompany(formData)
    if (res?.error) {
      setAssignError(res.error)
    } else {
      setIsAssigning(false)
      assignFormRef.current?.reset()
      setAssignError(null)
      alert('User assigned successfully!')
      setTimeout(() => {
        window.location.reload()
      }, 500)
    }
  }

  async function handleRemove(userId: string, targetCompanyId: string, companyName: string) {
    if (userId === currentUserId) {
      if (!confirm(`Are you sure you want to leave ${companyName}?`)) return
    } else {
      if (!confirm(`Are you sure you want to remove this user from ${companyName}?`)) return
    }
    
    const res = await removeUserFromCompany(userId, targetCompanyId)
    if (res?.error) {
      alert(res.error)
    } else {
      alert('User removed successfully!')
      setTimeout(() => {
        window.location.reload()
      }, 500)
    }
  }

  const selectedCompanyName = selectedFilter === 'ALL' ? 'All Companies' : companies.find(c => c.id === selectedFilter)?.name || 'Unknown'

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-white">Team Management</h1>
          <p className="text-sm text-gray-400 mt-1">Manage users and access across your companies.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex items-center">
            <Filter className="absolute left-3 h-4 w-4 text-gray-400" />
            <select 
              value={selectedFilter} 
              onChange={(e) => setSelectedFilter(e.target.value)}
              className="appearance-none bg-surface-1 border border-gray-800 text-white text-sm rounded-md pl-9 pr-8 py-2 focus:outline-none focus:border-gray-500 cursor-pointer"
            >
              {isPrivileged && <option value="ALL">All Companies</option>}
              {companies.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          
          {isPrivileged && (
            <>
              <button
                onClick={() => { setIsAssigning(!isAssigning); setIsInviting(false); }}
                className="flex items-center space-x-2 bg-surface-1 text-white border border-gray-800 px-4 py-2 rounded-md font-medium hover:bg-surface-0 transition-colors"
              >
                <LinkIcon className="h-4 w-4" />
                <span>Assign Existing</span>
              </button>
              <button
                onClick={() => { setIsInviting(!isInviting); setIsAssigning(false); }}
                className="flex items-center space-x-2 bg-white text-black px-4 py-2 rounded-md font-medium hover:bg-gray-100 transition-colors"
              >
                <Mail className="h-4 w-4" />
                <span>Invite User</span>
              </button>
            </>
          )}
        </div>
      </div>

      <div className="bg-surface-1 px-4 py-3 rounded-lg border border-gray-800 text-sm flex items-center shadow-sm">
        <span className="text-gray-400 mr-2">Showing:</span>
        <span className="text-white font-medium bg-surface-0 px-3 py-1 rounded-full border border-gray-700">
          {selectedCompanyName}
        </span>
      </div>

      {isInviting && isPrivileged && (
        <div className="bg-surface-1 p-6 rounded-lg border border-gray-800">
          <h2 className="text-lg font-medium text-white mb-4">Invite New User</h2>
          {inviteError && <p className="text-red-500 text-sm mb-4">{inviteError}</p>}
          <form ref={inviteFormRef} action={handleInvite} className="grid grid-cols-1 sm:grid-cols-2 gap-4" autoComplete="off">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Full Name</label>
              <input name="full_name" required autoComplete="off" className="w-full bg-surface-0 border border-gray-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-gray-500" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Email</label>
              <input name="email" type="email" required autoComplete="off" className="w-full bg-surface-0 border border-gray-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-gray-500" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Company</label>
              <select name="company_id" required autoComplete="off" className="w-full bg-surface-0 border border-gray-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-gray-500">
                <option value="">-- Choose Company --</option>
                {companies.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Role</label>
              <select name="role" required autoComplete="off" className="w-full bg-surface-0 border border-gray-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-gray-500">
                <option value="member">Member</option>
                <option value="admin">Admin</option>
                <option value="owner">Owner</option>
              </select>
            </div>
            <div className="sm:col-span-2 flex justify-end space-x-3 mt-2">
              <button type="button" onClick={() => setIsInviting(false)} className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 bg-white text-black text-sm font-medium rounded-md hover:bg-gray-100 transition-colors">
                Send Invite
              </button>
            </div>
          </form>
        </div>
      )}

      {isAssigning && isPrivileged && (
        <div className="bg-surface-1 p-6 rounded-lg border border-gray-800">
          <h2 className="text-lg font-medium text-white mb-4">Assign Existing User to Company</h2>
          {assignError && <p className="text-red-500 text-sm mb-4">{assignError}</p>}
          <form ref={assignFormRef} action={handleAssign} className="grid grid-cols-1 sm:grid-cols-3 gap-4" autoComplete="off">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Select User</label>
              <select name="user_id" required autoComplete="off" className="w-full bg-surface-0 border border-gray-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-gray-500">
                <option value="">-- Choose User --</option>
                {allProfiles.map(u => (
                  <option key={u.id} value={u.id}>{u.full_name || (u.email ? u.email.split('@')[0] : 'No Name')} ({u.email})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Company</label>
              <select name="company_id" required autoComplete="off" className="w-full bg-surface-0 border border-gray-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-gray-500">
                <option value="">-- Choose Company --</option>
                {companies.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Role</label>
              <select name="role" required autoComplete="off" className="w-full bg-surface-0 border border-gray-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-gray-500">
                <option value="member">Member</option>
                <option value="admin">Admin</option>
                <option value="owner">Owner</option>
              </select>
            </div>
            <div className="sm:col-span-3 flex justify-end space-x-3 mt-2">
              <button type="button" onClick={() => setIsAssigning(false)} className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 bg-white text-black text-sm font-medium rounded-md hover:bg-gray-100 transition-colors">
                Assign User
              </button>
            </div>
          </form>
        </div>
      )}

      {displayedUsers.length === 0 ? (
        <div className="text-center py-12 bg-surface-1 rounded-lg border border-gray-800 text-gray-400">
          No team members found for this selection.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-800 bg-surface-1">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-800 bg-surface-0/50">
                <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">User</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Email</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Companies & Roles</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {displayedUsers.map((member) => (
                <tr key={member.id} className="hover:bg-surface-0/50 transition-colors">
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-3">
                      <div className="h-8 w-8 rounded-full bg-surface-0 border border-gray-800 flex items-center justify-center overflow-hidden">
                        {member.avatar_url ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img src={member.avatar_url} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <UserPlus className="h-4 w-4 text-gray-400" />
                        )}
                      </div>
                      <span className="text-sm font-medium text-white">
                        {member.full_name || 'Unknown'}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-400">
                    {member.email || 'N/A'}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-2">
                      {member.memberships.map((m, idx) => {
                        const currentUserRoleData = currentUserRoles.find(r => r.company_id === m.company_id)
                        let canRemove = false
                        if (currentUserRoleData) {
                          if (currentUserRoleData.role === 'owner') canRemove = true
                          else if (currentUserRoleData.role === 'admin' && m.role !== 'owner') canRemove = true
                          else if (currentUserRoleData.role === 'member' && member.id === currentUserId) canRemove = true
                        }
                        return (
                          <span key={idx} className="px-2 py-1 text-xs font-medium rounded-full bg-gray-800 text-gray-300 flex items-center space-x-1">
                            <span className="text-gray-400">{m.company_name}:</span>
                            <span className="capitalize text-white">{m.role}</span>
                            {canRemove && (
                              <button 
                                onClick={() => handleRemove(member.id, m.company_id, m.company_name)}
                                className="ml-1 text-gray-500 hover:text-red-400 transition-colors focus:outline-none"
                                title={`Remove from ${m.company_name}`}
                              >
                                <X className="h-3 w-3" />
                              </button>
                            )}
                          </span>
                        )
                      })}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

