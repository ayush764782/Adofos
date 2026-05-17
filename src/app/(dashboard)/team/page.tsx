import { createServerClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { TeamClient } from './TeamClient'
import { Database } from '@/lib/supabase/types'

type UserProfile = Database['public']['Tables']['user_profiles']['Row']

export default async function TeamPage() {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''
  
  let allProfiles: UserProfile[] = []
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let allCompanyLinks: any[] = []

  if (supabaseKey) {
    const { createClient } = await import('@supabase/supabase-js')
    const supabaseAdmin = createClient(supabaseUrl, supabaseKey)

    const { data: profiles } = await supabaseAdmin.from('user_profiles').select('*')
    if (profiles) allProfiles = profiles;

    const { data: links } = await supabaseAdmin.from('user_companies').select('company_id, role, user_id')
    if (links) allCompanyLinks = links;
  }

  return <TeamClient allProfiles={allProfiles} allCompanyLinks={allCompanyLinks} currentUserId={user.id} />
}
