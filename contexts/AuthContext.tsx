import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { Lawyer } from "@/types";

interface AuthContextType {
  session: Session | null;
  user: User | null;
  lawyerProfile: Lawyer | null;
  isLoading: boolean;
  isLawyer: boolean;
  signInWithOtp: (email: string) => Promise<void>;
  verifyOtp: (email: string, token: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshLawyerProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [lawyerProfile, setLawyerProfile] = useState<Lawyer | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchLawyerProfile = useCallback(async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from("lawyers")
        .select("*")
        .eq("user_id", userId)
        .single();

      if (error && error.code !== "PGRST116") {
        console.error("Error fetching lawyer profile:", error);
        return null;
      }

      return data as Lawyer | null;
    } catch (error) {
      console.error("Error fetching lawyer profile:", error);
      return null;
    }
  }, []);

  const refreshLawyerProfile = useCallback(async () => {
    if (user) {
      const profile = await fetchLawyerProfile(user.id);
      setLawyerProfile(profile);
    }
  }, [user, fetchLawyerProfile]);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);

      if (session?.user) {
        const profile = await fetchLawyerProfile(session.user.id);
        setLawyerProfile(profile);
      }

      setIsLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);

      if (session?.user) {
        const profile = await fetchLawyerProfile(session.user.id);
        setLawyerProfile(profile);
      } else {
        setLawyerProfile(null);
      }

      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [fetchLawyerProfile]);

  const signInWithOtp = async (email: string) => {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: true,
      },
    });
    if (error) throw error;
  };

  const verifyOtp = async (email: string, token: string) => {
    const { error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: "email",
    });
    if (error) throw error;
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setLawyerProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        lawyerProfile,
        isLoading,
        isLawyer: !!lawyerProfile,
        signInWithOtp,
        verifyOtp,
        signOut,
        refreshLawyerProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
