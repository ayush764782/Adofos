"use client";

import { useState } from 'react';
import { updateProfile } from '@/lib/supabase/actions';

export default function SettingsClient({ initialName, initialAvatar }: { initialName: string, initialAvatar: string }) {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleUpdate(formData: FormData) {
    setError(null);
    setSuccess(false);
    const res = await updateProfile(formData);
    if (res?.error) {
      setError(res.error);
    } else {
      setSuccess(true);
      setTimeout(() => {
        window.location.reload();
      }, 500);
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-sm text-gray-400 mt-1">Manage your personal profile and preferences.</p>
      </div>

      <div className="bg-surface-1 p-6 rounded-lg border border-gray-800">
        <h2 className="text-lg font-medium text-white mb-4">Profile Information</h2>
        
        {error && <div className="text-red-500 text-sm mb-4">{error}</div>}
        {success && <div className="text-green-500 text-sm mb-4">Profile updated successfully! Refreshing...</div>}
        
        <form action={handleUpdate} className="space-y-4" autoComplete="off">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Full Name</label>
            <input 
              name="full_name" 
              defaultValue={initialName} 
              autoComplete="off" 
              className="w-full bg-surface-0 border border-gray-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-gray-500" 
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Avatar URL</label>
            <input 
              name="avatar_url" 
              defaultValue={initialAvatar} 
              autoComplete="off" 
              className="w-full bg-surface-0 border border-gray-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-gray-500" 
            />
          </div>
          <div className="flex justify-end pt-2">
            <button type="submit" className="px-4 py-2 bg-white text-black text-sm font-medium rounded-md hover:bg-gray-100 transition-colors">
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
