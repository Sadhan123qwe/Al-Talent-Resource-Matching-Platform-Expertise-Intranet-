import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const supabaseUrl = process.env.VITE_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceKey) {
      return res.status(500).json({ error: 'Supabase environment variables not configured' });
    }

    const supabase = createClient(supabaseUrl, serviceKey);

    // Support both naming conventions from frontend
    const {
      fullName, name, email, department, password,
      role, employeeId
    } = req.body;

    const displayName = fullName || name;

    if (!email || !password) {
      return res.status(400).json({ error: 'email and password are required' });
    }

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: {
        full_name: displayName,
        name: displayName,
        role: role || 'employee',
        department,
        employeeId
      },
      email_confirm: true
    });

    if (error) return res.status(400).json({ error: error.message });
    return res.status(200).json({ success: true, user: data.user });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
