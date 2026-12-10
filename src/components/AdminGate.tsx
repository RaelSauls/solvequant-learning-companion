import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';

interface AdminGateProps {
  children: ReactNode;
  onNavigate: (path: string) => void;
}

type Access = 'checking' | 'signed-out' | 'not-admin' | 'admin';

const inputClass =
  'bg-[#142847] border border-[#233E66] rounded-lg px-3 py-2 text-sm text-white';
const buttonClass =
  'px-4 py-2 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white cursor-pointer disabled:opacity-50';

export default function AdminGate({ children, onNavigate }: AdminGateProps) {
  const [userId, setUserId] = useState<string | null | undefined>(undefined);
  const [access, setAccess] = useState<Access>('checking');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user.id ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (userId === undefined) return;
    if (userId === null) {
      setAccess('signed-out');
      return;
    }
    setAccess('checking');
    supabase.rpc('is_admin').then(({ data, error: rpcError }) => {
      if (rpcError) setError(rpcError.message);
      setAccess(data === true ? 'admin' : 'not-admin');
    });
  }, [userId]);

  const signIn = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (signInError) setError(signInError.message);
    setPassword('');
    setBusy(false);
  };

  const signOut = () => {
    setError('');
    void supabase.auth.signOut();
  };

  if (access === 'admin') {
    return (
      <>
        {children}
        <button
          type="button"
          onClick={signOut}
          className={`fixed bottom-4 right-4 z-50 ${buttonClass}`}
        >
          Sign out
        </button>
      </>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0A1628] text-slate-100 p-4">
      <div className="w-full max-w-sm bg-[#0F1E36] border border-[#233B61] rounded-2xl p-6 flex flex-col gap-4">
        <h1 className="text-base font-semibold">Admin sign in</h1>
        {access === 'checking' && <p className="text-sm">Checking access…</p>}
        {access === 'signed-out' && (
          <form onSubmit={signIn} className="flex flex-col gap-3">
            <input
              type="email"
              required
              autoComplete="username"
              placeholder="Email"
              aria-label="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
            <input
              type="password"
              required
              autoComplete="current-password"
              placeholder="Password"
              aria-label="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
            />
            <button type="submit" disabled={busy} className={buttonClass}>
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        )}
        {access === 'not-admin' && (
          <>
            <p className="text-sm">This account does not have admin access.</p>
            <button type="button" onClick={signOut} className={buttonClass}>
              Sign out
            </button>
          </>
        )}
        {error && (
          <p role="alert" className="text-sm text-rose-300">
            {error}
          </p>
        )}
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="text-xs text-slate-400 hover:text-white cursor-pointer"
        >
          Back to learning site
        </button>
      </div>
    </div>
  );
}
