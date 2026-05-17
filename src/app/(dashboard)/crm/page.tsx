/* eslint-disable @typescript-eslint/no-explicit-any */
import { createServerClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { CRMClient } from './CRMClient'
import type { Lead, LeadConversation } from './CRMClient'

export default async function CRMPage() {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch companies user has access to
  const { data: userCompanies } = await supabase
    .from('user_companies')
    .select('company_id, companies(*)')
    .eq('user_id', user.id)

  const companyIds = userCompanies?.map((uc: any) => uc.company_id) || []

  // Fetch leads and conversations
  let leads: Lead[] = []
  let conversations: LeadConversation[] = []

  if (companyIds.length > 0) {
    const { data: leadsData } = await supabase
      .from('leads')
      .select('*, user_profiles!leads_assigned_to_fkey(full_name)')
      .in('company_id', companyIds)
      .order('created_at', { ascending: false })
      
    if (leadsData) {
      leads = leadsData as unknown as Lead[]
      const leadIds = leadsData.map((l: any) => l.id)
      if (leadIds.length > 0) {
        const { data: convData } = await supabase
          .from('lead_conversations')
          .select('*')
          .in('lead_id', leadIds)
          .order('touch_date', { ascending: false })
          .order('created_at', { ascending: false })
        if (convData) conversations = convData
      }
    }
  }

  return (
    <CRMClient 
      initialLeads={leads} 
      initialConversations={conversations} 
      currentUserId={user.id} 
    />
  )
}
