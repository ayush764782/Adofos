/* eslint-disable @typescript-eslint/no-explicit-any */
'use server';

import { createServerClient } from '../server';
import { revalidatePath } from 'next/cache';

const db = (supabase: any, table: string) => supabase.from(table) as any;

export async function createGoal(formData: FormData) {
  const company_id = formData.get('company_id') as string;
  const title = (formData.get('title') as string)?.trim();

  if (!company_id || !title) return { error: 'Company and title are required' };

  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };

  const assigned_to = (formData.get('assigned_to') as string) || user.id;

  const insert: Record<string, any> = {
    company_id,
    title,
    status: (formData.get('status') as string) || 'active',
    goal_type: (formData.get('goal_type') as string) || 'daily',
    assigned_to,
    progress: 0,
  };

  const priority = formData.get('priority') as string;
  if (priority) insert.priority = priority;

  const description = formData.get('description') as string;
  if (description) insert.description = description;

  const target_date = formData.get('target_date') as string;
  if (target_date) insert.target_date = target_date;

  const parent_id = formData.get('parent_id') as string;
  if (parent_id) insert.parent_id = parent_id;

  const { data: goal, error } = await db(supabase, 'goals').insert(insert).select().single();
  if (error) return { error: error.message };

  revalidatePath('/goals');
  return { success: true, data: goal };
}

export async function updateGoalField(formData: FormData) {
  const goalId = formData.get('goal_id') as string;
  if (!goalId) return { error: 'Invalid input' };

  const supabase = await createServerClient();
  const updates: Record<string, any> = {};

  if (formData.has('title')) updates.title = formData.get('title');
  if (formData.has('status')) updates.status = formData.get('status');
  if (formData.has('priority')) updates.priority = formData.get('priority');
  if (formData.has('target_date')) updates.target_date = (formData.get('target_date') as string) || null;
  if (formData.has('progress')) updates.progress = parseInt(formData.get('progress') as string);
  if (formData.has('progress_note')) updates.progress_note = (formData.get('progress_note') as string) || null;
  if (formData.has('description')) updates.description = (formData.get('description') as string) || null;

  if (Object.keys(updates).length === 0) return { success: true };

  const { error } = await db(supabase, 'goals').update(updates).eq('id', goalId);
  if (error) return { error: error.message };

  revalidatePath('/goals');
  return { success: true };
}

export async function updateGoalProgress(formData: FormData) {
  const goalId = formData.get('goal_id') as string;
  const progress = parseInt(formData.get('progress') as string);
  if (!goalId || isNaN(progress) || progress < 0 || progress > 100) return { error: 'Invalid input' };

  const supabase = await createServerClient();
  const updates: Record<string, any> = { progress };
  const note = formData.get('progress_note') as string;
  if (note !== null) updates.progress_note = note || null;

  const { error } = await db(supabase, 'goals').update(updates).eq('id', goalId);
  if (error) return { error: error.message };

  revalidatePath('/goals');
  return { success: true };
}

export async function updateGoalStatus(formData: FormData) {
  const goalId = formData.get('goal_id') as string;
  const status = formData.get('status') as string;
  if (!goalId || !['active', 'achieved', 'archived'].includes(status)) return { error: 'Invalid input' };

  const supabase = await createServerClient();
  const updateData: Record<string, any> = { status };
  if (status === 'achieved') updateData.progress = 100;

  const { error } = await db(supabase, 'goals').update(updateData).eq('id', goalId);
  if (error) return { error: error.message };

  revalidatePath('/goals');
  return { success: true };
}

export async function deleteGoal(formData: FormData) {
  const goalId = formData.get('goal_id') as string;
  if (!goalId) return { error: 'Invalid input' };

  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };

  const { data: goal } = await db(supabase, 'goals').select('assigned_to').eq('id', goalId).single();
  if (!goal) return { error: 'Goal not found' };
  if (goal.assigned_to !== user.id) return { error: 'Only the owner can delete this goal' };

  const { error } = await db(supabase, 'goals').delete().eq('id', goalId);
  if (error) return { error: error.message };

  revalidatePath('/goals');
  return { success: true };
}
