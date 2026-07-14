import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../supabase/client';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch user profile from database
  const fetchProfile = async (userId, userEmail, userMetadata) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      
      if (error) {
        console.error('Error fetching profile:', error);
        
        // If profile doesn't exist, let's create a fallback profile in the DB
        if (error.code === 'PGRST116') {
          console.warn('Profile not found in database. Creating a fallback profile...');
          const newProfile = {
            id: userId,
            nama: userMetadata?.nama || userEmail?.split('@')[0] || 'User',
            email: userEmail || '',
            role: userMetadata?.role || 'siswa',
            created_at: new Date().toISOString()
          };
          
          const { data: insertedData, error: insertError } = await supabase
            .from('profiles')
            .insert([newProfile])
            .select()
            .single();

          if (insertError) {
            console.error('Failed to create fallback profile in DB:', insertError);
            return newProfile;
          }
          return insertedData;
        }
        
        return {
          id: userId,
          nama: userMetadata?.nama || userEmail?.split('@')[0] || 'User',
          email: userEmail || '',
          role: userMetadata?.role || 'siswa',
          created_at: new Date().toISOString()
        };
      }
      return data;
    } catch (err) {
      console.error('Unexpected profile fetch error:', err);
      return {
        id: userId,
        nama: userMetadata?.nama || userEmail?.split('@')[0] || 'User',
        email: userEmail || '',
        role: userMetadata?.role || 'siswa',
        created_at: new Date().toISOString()
      };
    }
  };

  useEffect(() => {
    // Check active session on mount
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
        const userProfile = await fetchProfile(session.user.id, session.user.email, session.user.user_metadata);
        setProfile(userProfile);
      } else {
        setUser(null);
        setProfile(null);
      }
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setLoading(true);
        if (session?.user) {
          setUser(session.user);
          const userProfile = await fetchProfile(session.user.id, session.user.email, session.user.user_metadata);
          setProfile(userProfile);
        } else {
          setUser(null);
          setProfile(null);
        }
        setLoading(false);
      }
    );

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  // Register function
  const register = async (email, password, nama, role = 'siswa') => {
    const { data: rpcData, error: rpcError } = await supabase.rpc('register_user', {
      p_email: email,
      p_password: password,
      p_nama: nama,
      p_role: role
    });

    if (rpcError) throw rpcError;
    if (rpcData && rpcData.error) throw new Error(rpcData.error);

    // Automatically sign in the user using the credentials they just created
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) throw authError;
    return authData;
  };

  // Login function
  const login = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;
    return data;
  };

  // Logout function
  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setUser(null);
    setProfile(null);
  };

  // Reset password email function
  const resetPassword = async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login?reset=true`,
    });
    if (error) throw error;
  };

  const value = {
    user,
    profile,
    loading,
    register,
    login,
    logout,
    resetPassword,
    refreshProfile: async () => {
      if (user) {
        const userProfile = await fetchProfile(user.id, user.email, user.user_metadata);
        setProfile(userProfile);
      }
    }
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
