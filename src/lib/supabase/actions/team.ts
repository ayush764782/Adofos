'use server';

import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '../server';

/* eslint-disable @typescript-eslint/no-explicit-any */

function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!supabaseKey) return null;
  return createClient(supabaseUrl, supabaseKey);
}

export async function inviteUser(formData: FormData) {
  const email = formData.get('email') as string;
  const fullName = formData.get('full_name') as string;
  const company_id = formData.get('company_id') as string;
  const role = (formData.get('role') as string) || 'member';

  if (!email || !company_id) return { error: 'Email and company are required' };

  const supabaseAdmin = createAdminClient();
  if (!supabaseAdmin) return { error: 'Service role key not configured' };

  const { error: inviteError } = await supabaseAdmin.auth.admin.inviteUserByEmail(email, {
    data: { full_name: fullName },
  });
  if (inviteError) return { error: inviteError.message };

  const { data: usersData, error: listError } = await supabaseAdmin.auth.admin.listUsers();
  if (listError) return { error: listError.message };

  const foundUser = usersData.users.find((u: any) => u.email === email);
  if (foundUser) {
    const { error: insertError } = await supabaseAdmin
      .from('user_companies')
      .insert({ user_id: foundUser.id, company_id, role });
    if (insertError && insertError.code !== '23505') return { error: insertError.message };
  }

  const { revalidatePath } = await import('next/cache');
  revalidatePath('/team');
  return { success: true };
}

export async function assignUserToCompany(formData: FormData) {
  const user_id = formData.get('user_id') as string;
  const company_id = formData.get('company_id') as string;
  const role = (formData.get('role') as string) || 'member';

  if (!user_id || !company_id) return { error: 'Missing parameters' };

  const supabaseAdmin = createAdminClient();
  if (!supabaseAdmin) return { error: 'Service role key not configured' };

  const { error } = await supabaseAdmin
    .from('user_companies')
    .insert({ user_id, company_id, role });
  if (error) return { error: error.message };

  const { revalidatePath } = await import('next/cache');
  revalidatePath('/team');
  return { success: true };
}

export async function removeUserFromCompany(userId: string, companyId: string) {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  const supabaseAdmin = createAdminClient();
  if (!supabaseAdmin) return { error: 'Service role key not configured' };

  const { data: currentUserRoleData } = await supabaseAdmin
    .from('user_companies')
    .select('role')
    .eq('user_id', user.id)
    .eq('company_id', companyId)
    .single();

  if (!currentUserRoleData) return { error: 'Permission denied' };

  const currentUserRole = currentUserRoleData.role;
  if (currentUserRole === 'member') {
    if (user.id !== userId) return { error: 'Permission denied' };
  } else if (currentUserRole === 'admin') {
    const { data: targetUserRoleData } = await supabaseAdmin
      .from('user_companies')
      .select('role')
      .eq('user_id', userId)
      .eq('company_id', companyId)
      .single();
    if (targetUserRoleData && targetUserRoleData.role === 'owner') return { error: 'Permission denied' };
  } else if (currentUserRole !== 'owner') {
    return { error: 'Permission denied' };
  }

  const { error } = await supabaseAdmin
    .from('user_companies')
    .delete()
    .eq('user_id', userId)
    .eq('company_id', companyId);
  if (error) return { error: error.message };

  const { revalidatePath } = await import('next/cache');
  revalidatePath('/team');
  return { success: true };
}

export async function updateProfile(formData: FormData) {
  const fullName = formData.get('full_name') as string;
  const avatarUrl = formData.get('avatar_url') as string;

  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };

  const supabaseAdmin = createAdminClient();
  if (!supabaseAdmin) return { error: 'Service role key not configured' };

  const { error } = await supabaseAdmin
    .from('user_profiles')
    .update({ full_name: fullName, avatar_url: avatarUrl })
    .eq('id', user.id);
  if (error) return { error: error.message };

  const { revalidatePath } = await import('next/cache');
  revalidatePath('/settings');
  revalidatePath('/team');
  return { success: true };
}
