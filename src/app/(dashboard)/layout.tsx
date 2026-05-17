import { redirect } from 'next/navigation'
import { createServerClient } from '@/lib/supabase/server'
import { Sidebar } from '@/components/layout/Sidebar'
import { Header } from '@/components/layout/Header'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createServerClient()
  
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect('/login')
  }

  // Fetch user profile
  const { data: userProfile } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  // Fetch companies user has access to
  const { data: userCompanies } = await supabase
    .from('user_companies')
    .select(`
      company_id,
      companies (
        id,
        name
      )
    `)
    .eq('user_id', user.id)

  const companies = userCompanies
    ? userCompanies
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        .map((uc: { companies: any }) => uc.companies)
        .filter(Boolean)
    : []

  return (
    <div className="flex h-screen bg-surface-0 text-white">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header userProfile={userProfile} companies={companies} />
        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
