/* eslint-disable @typescript-eslint/no-explicit-any */
'use server';

import { createServerClient } from '../server';
import { revalidatePath } from 'next/cache';

// Shorthand: cast the whole query builder to any so TS doesn't complain about
// untyped tables while the DB types are still being generated.
const db = (supabase: any, table: string) => supabase.from(table) as any;

export async function createLead(formData: FormData) {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  const company_id = formData.get('company_id') as string;
  if (!company_id) return { error: 'Company ID is required' };

  const data = {
    company_id,
    assigned_to: user.id,
    name: formData.get('name') as string,
    email: (formData.get('email') as string) || '',
    phone: (formData.get('phone') as string) || null,
    whatsapp: (formData.get('whatsapp') as string) || null,
    linkedin_url: (formData.get('linkedin_url') as string) || null,
    company_name: (formData.get('company_name') as string) || null,
    title: (formData.get('title') as string) || null,
    source_channel: (formData.get('source_channel') as string) || null,
    capture_action: (formData.get('capture_action') as string) || null,
    company_stage: (formData.get('company_stage') as string) || null,
    team_size: formData.get('team_size') ? parseInt(formData.get('team_size') as string) : null,
    current_pain: (formData.get('current_pain') as string) || null,
    current_tools: (formData.get('current_tools') as string) || null,
    decision_makers: (formData.get('decision_makers') as string) || null,
    budget_signal: (formData.get('budget_signal') as string) || null,
    timeline: (formData.get('timeline') as string) || null,
    quality: (formData.get('quality') as string) || null,
    quality_reason: (formData.get('quality_reason') as string) || null,
    stage: (formData.get('stage') as string) || 'New',
    value: formData.get('value') ? parseInt(formData.get('value') as string) : 0,
    probability: formData.get('probability') ? parseInt(formData.get('probability') as string) : null,
    next_action: (formData.get('next_action') as string) || null,
    next_action_date: (formData.get('next_action_date') as string) || null,
  };

  if (!data.name) return { error: 'Name is required' };

  const { error } = await db(supabase, 'leads').insert(data);
  if (error) {
    console.error('leads insert error:', error);
    if (error.code === '42501') return { error: 'Permission denied. Are you in the right company?' };
    return { error: error.message };
  }

  revalidatePath('/crm');
  return { success: true };
}

export async function updateLead(formData: FormData) {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  const lead_id = formData.get('lead_id') as string;
  if (!lead_id) return { error: 'Lead ID is required' };

  const updateData: Record<string, any> = { updated_at: new Date().toISOString() };
  Array.from(formData.entries()).forEach(([key, value]) => {
    if (key !== 'lead_id' && key !== 'company_id') {
      if (value === '') updateData[key] = null;
      else if (['team_size', 'value', 'probability'].includes(key)) updateData[key] = parseInt(value as string);
      else updateData[key] = value;
    }
  });

  const { error } = await db(supabase, 'leads').update(updateData).eq('id', lead_id);
  if (error) {
    console.error('leads update error:', error);
    return { error: error.message };
  }

  revalidatePath('/crm');
  return { success: true };
}

export async function deleteLead(formData: FormData) {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  const lead_id = formData.get('lead_id') as string;
  if (!lead_id) return { error: 'Lead ID is required' };

  const { error } = await db(supabase, 'leads').delete().eq('id', lead_id);
  if (error) {
    console.error('leads delete error:', error);
    return { error: error.message };
  }

  revalidatePath('/crm');
  return { success: true };
}

export async function createConversation(formData: FormData) {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  const lead_id = formData.get('lead_id') as string;
  if (!lead_id) return { error: 'Lead ID is required' };

  const data = {
    lead_id,
    user_id: user.id,
    touch_type: formData.get('touch_type') as string,
    touch_date: (formData.get('touch_date') as string) || new Date().toISOString().split('T')[0],
    notes: (formData.get('notes') as string) || null,
    their_response: (formData.get('their_response') as string) || null,
    next_step: (formData.get('next_step') as string) || null,
    next_step_date: (formData.get('next_step_date') as string) || null,
  };

  const { error } = await db(supabase, 'lead_conversations').insert(data);
  if (error) {
    console.error('lead_conversations insert error:', error);
    return { error: error.message };
  }

  if (data.next_step) {
    await db(supabase, 'leads').update({
      next_action: data.next_step,
      next_action_date: data.next_step_date || null,
      updated_at: new Date().toISOString(),
    }).eq('id', lead_id);
  }

  revalidatePath('/crm');
  return { success: true };
}

export async function moveLeadStage(formData: FormData) {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  const lead_id = formData.get('lead_id') as string;
  const new_stage = formData.get('stage') as string;
  const old_stage = formData.get('old_stage') as string;
  if (!lead_id || !new_stage) return { error: 'Lead ID and New Stage are required' };

  const { error } = await db(supabase, 'leads').update({
    stage: new_stage,
    updated_at: new Date().toISOString(),
  }).eq('id', lead_id);
  if (error) {
    console.error('moveLeadStage error:', error);
    return { error: error.message };
  }

  await db(supabase, 'lead_conversations').insert({
    lead_id,
    user_id: user.id,
    touch_type: 'other',
    notes: `Automatically logged: Stage moved from ${old_stage || 'Unknown'} to ${new_stage}`,
    touch_date: new Date().toISOString().split('T')[0],
  });

  revalidatePath('/crm');
  return { success: true };
}

export async function setNextAction(formData: FormData) {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  const lead_id = formData.get('lead_id') as string;
  if (!lead_id) return { error: 'Lead ID is required' };

  const { error } = await db(supabase, 'leads').update({
    next_action: (formData.get('next_action') as string) || null,
    next_action_date: (formData.get('next_action_date') as string) || null,
    updated_at: new Date().toISOString(),
  }).eq('id', lead_id);
  if (error) {
    console.error('setNextAction error:', error);
    return { error: error.message };
  }

  revalidatePath('/crm');
  return { success: true };
}
