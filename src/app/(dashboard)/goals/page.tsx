/* eslint-disable @typescript-eslint/no-explicit-any */
import { createServerClient } from '@/lib/supabase/server'
import { createClient } from '@supabase/supabase-js'
import { redirect } from 'next/navigation'
import { GoalsWorkspace } from './GoalsWorkspace'

export default async function GoalsPage() {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: userCompanies } = await supabase
    .from('user_companies')
    .select('company_id')
    .eq('user_id', user.id)

  const companyIds = (userCompanies as { company_id: string }[] | null)?.map(uc => uc.company_id) || []

  let goals: any[] = []
  let companyUsers: any[] = []

  if (companyIds.length > 0) {
    const { data } = await supabase
      .from('goals')
      .select('*')
      .in('company_id', companyIds)
      .order('created_at', { ascending: false })
    if (data) goals = data

    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''
    if (supabaseKey) {
      const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, supabaseKey)
      const { data: users } = await admin
        .from('user_companies')
        .select('user_id, user_profiles(*)')
        .in('company_id', companyIds)
      if (users) {
        const map = new Map()
        users.forEach((u: any) => { if (u.user_profiles) map.set(u.user_id, u.user_profiles) })
        companyUsers = Array.from(map.values())
      }
    }
  }

  return (
    <GoalsWorkspace
      initialGoals={goals}
      companyUsers={companyUsers}
      currentUserId={user.id}
    />
  )
}
