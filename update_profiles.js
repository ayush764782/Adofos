const fs = require('fs');
const env = fs.readFileSync('.env.local', 'utf-8');
const lines = env.split('\n');
let url = '';
let key = '';
lines.forEach(l => {
  if (l.startsWith('NEXT_PUBLIC_SUPABASE_URL=')) url = l.split('=')[1].replace(/['"]+/g, '').trim();
  if (l.startsWith('SUPABASE_SERVICE_ROLE_KEY=')) key = l.split('=')[1].replace(/['"]+/g, '').trim();
});

const update = async () => {
  const { createClient } = require('@supabase/supabase-js');
  const supabase = createClient(url, key);
  const { data: users, error } = await supabase.from('user_profiles').select('id, email, full_name');
  if (users) {
    for (const u of users) {
      if (!u.full_name && u.email) {
        let prefix = u.email.split('@')[0];
        let newName = prefix.charAt(0).toUpperCase() + prefix.slice(1);
        await supabase.from('user_profiles').update({ full_name: newName }).eq('id', u.id);
        console.log('Updated', u.email, 'to', newName);
      }
    }
  }
};
update();
