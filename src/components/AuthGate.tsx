import { useState, useEffect, type FormEvent, type ReactNode } from 'react';
import { Lock, ArrowRight, Sparkles, LogOut } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const LOCAL_AUTH_KEY = 'interactive_folio_local_auth';

interface AuthGateProps {
  children: (ctx: { userEmail: string; signOut: () => Promise<void> }) => ReactNode;
}

export function AuthGate({ children }: AuthGateProps) {
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!supabase) {
      const saved = sessionStorage.getItem(LOCAL_AUTH_KEY);
      if (saved) setUserEmail(saved);
      setLoading(false);
      return;
    }

    void supabase.auth.getSession().then(({ data }) => {
      setUserEmail(data.session?.user?.email ?? null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      if (!supabase) {
        const cleanEmail = email.trim() || 'studio@vanguardatelier.com';
        sessionStorage.setItem(LOCAL_AUTH_KEY, cleanEmail);
        setUserEmail(cleanEmail);
        return;
      }

      if (mode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLocalDemoSignIn = () => {
    const demoEmail = 'studio@vanguardatelier.com';
    sessionStorage.setItem(LOCAL_AUTH_KEY, demoEmail);
    setUserEmail(demoEmail);
  };

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    } else {
      sessionStorage.removeItem(LOCAL_AUTH_KEY);
    }
    setUserEmail(null);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-bg text-sm text-brand-muted">
        Checking Studio session...
      </div>
    );
  }

  if (userEmail) {
    return <>{children({ userEmail, signOut })}</>;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-bg px-4 py-12 text-brand-text">
      <div className="w-full max-w-md rounded-2xl border border-brand-border bg-brand-surface p-8 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-accent text-white shadow-sm">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-accent">
              Interactive Folio Studio
            </p>
            <h1 className="font-display text-2xl font-semibold">
              {mode === 'signin' ? 'Sign In to Workspace' : 'Create Studio Account'}
            </h1>
          </div>
        </div>

        {!isSupabaseConfigured && (
          <div className="mt-5 rounded-xl border border-brand-accent/30 bg-brand-accent/10 p-3.5 text-xs leading-relaxed text-brand-text">
            <div className="flex items-center gap-1.5 font-semibold text-brand-accent">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Local Studio Mode Active</span>
            </div>
            <p className="mt-1 text-brand-muted">
              Supabase keys aren’t set in <code>.env.local</code> yet. Enter any
              email or continue in Local Studio Mode to test the full Dashboard,
              Analytics, and Bookshelf immediately.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-brand-muted">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="studio@vanguardatelier.com"
              className="mt-1.5 w-full rounded-lg border border-brand-border bg-brand-bg px-3.5 py-2.5 text-sm text-brand-text outline-none focus:border-brand-accent"
            />
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-brand-muted">
              Password
            </label>
            <input
              type="password"
              required={isSupabaseConfigured}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-lg border border-brand-border bg-brand-bg px-3.5 py-2.5 text-sm text-brand-text outline-none focus:border-brand-accent"
            />
          </div>

          {errorMsg && (
            <p className="rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-600">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-accent py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-md transition hover:brightness-110 disabled:opacity-50"
          >
            <span>
              {mode === 'signin' ? 'Enter Studio Dashboard' : 'Create Account'}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {!isSupabaseConfigured ? (
          <button
            type="button"
            onClick={handleLocalDemoSignIn}
            className="mt-3 w-full rounded-full border border-brand-border bg-brand-bg py-2.5 text-xs font-semibold text-brand-text transition hover:border-brand-accent"
          >
            Continue in Local Studio Mode (1-Click)
          </button>
        ) : (
          <div className="mt-4 text-center text-xs text-brand-muted">
            {mode === 'signin' ? (
              <button
                type="button"
                onClick={() => setMode('signup')}
                className="hover:text-brand-accent hover:underline"
              >
                Need an account? Sign up
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setMode('signin')}
                className="hover:text-brand-accent hover:underline"
              >
                Already have an account? Sign in
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export { LogOut };
