// We only need the standard supabase client now!
const { supabase } = require('../config/supabase');

// ─── Email Register ───────────────────────────────────────
exports.register = async (req, res) => {
  const { name, email, password } = req.body;
  
  try {
    // We save the 'name' directly into Supabase's built-in metadata
    const { data, error } = await supabase.auth.signUp({ 
      email, 
      password,
      options: {
        data: { full_name: name } 
      }
    });
    
    if (error) return res.status(400).json({ message: error.message });

    res.status(200).json({
      access_token: data.session?.access_token,
      refresh_token: data.session?.refresh_token,
      user: data.user
    });
    
  } catch (e) { 
    res.status(500).json({ message: e.message }); 
  }
};

// ─── Email Login ──────────────────────────────────────────
exports.login = async (req, res) => {
  const { email, password } = req.body;
  
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    
    if (error) return res.status(401).json({ message: error.message });

    res.status(200).json({
      access_token: data.session?.access_token,
      refresh_token: data.session?.refresh_token,
      user: data.user
    });
    
  } catch (e) { 
    res.status(500).json({ message: e.message }); 
  }
};

// ─── Google OAuth — Step 1: Get redirect URL ─────────────
exports.googleAuthUrl = async (req, res) => {
  try {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: 'speechtherapy://auth/callback' 
      }
    });
    
    if (error) return res.status(400).json({ message: error.message });
    res.status(200).json({ url: data.url });
    
  } catch (e) { 
    res.status(500).json({ message: e.message }); 
  }
};

// ─── Google OAuth — Step 2: Exchange code for session ────
exports.googleCallback = async (req, res) => {
  const { code } = req.body;
  
  try {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    
    if (error) return res.status(400).json({ message: error.message });

    res.status(200).json({
      access_token: data.session?.access_token,
      refresh_token: data.session?.refresh_token,
      user: data.user
    });
    
  } catch (e) { 
    res.status(500).json({ message: e.message }); 
  }
};

// ─── Logout ───────────────────────────────────────────────
exports.logout = async (req, res) => {
  try {
    await supabase.auth.signOut();
    res.status(200).json({ message: 'Logged out successfully' });
  } catch (e) { 
    res.status(500).json({ message: e.message }); 
  }
};