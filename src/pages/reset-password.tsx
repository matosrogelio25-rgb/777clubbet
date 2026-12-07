import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import { AlertCircle, Loader2, CheckCircle, Eye, EyeOff } from 'lucide-react';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') ?? '';

  const [form, setForm] = useState({ password: '', confirm: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!token) setError('Invalid or missing reset token. Please request a new reset link.');
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return; }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password: form.password }),
      });
      const d = await res.json() as { ok?: boolean; error?: string };
      if (!res.ok) { setError(d.error ?? 'Something went wrong.'); return; }
      setDone(true);
      setTimeout(() => navigate('/login'), 3000);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Reset Password — GoldBet Casino</title>
        <meta name="description" content="Set a new password for your GoldBet Casino account." />
        <meta name="robots" content="noindex" />
      </Helmet>
      <main className="min-h-screen flex items-center justify-center px-4 py-20 bg-[hsl(var(--background))]">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-8">
            <Link to="/" className="inline-block">
              <span className="text-3xl font-black tracking-wider text-[hsl(var(--primary))]" style={{ fontFamily: 'var(--font-heading)' }}>
                GOLD<span className="text-foreground">BET</span>
              </span>
            </Link>
            <h1 className="sr-only">Reset Password — GoldBet Casino</h1>
            <p className="text-[hsl(var(--muted-foreground))] text-sm mt-1">Set New Password</p>
          </div>

          <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-sm p-8">
            {done ? (
              <div className="flex flex-col items-center gap-4 py-4 text-center">
                <div className="w-12 h-12 rounded-full bg-[hsl(var(--success))]/10 flex items-center justify-center">
                  <CheckCircle size={24} className="text-[hsl(var(--success))]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground mb-1">Password updated!</p>
                  <p className="text-xs text-[hsl(var(--muted-foreground))]">Redirecting you to sign in…</p>
                </div>
              </div>
            ) : (
              <>
                {error && (
                  <div className="flex items-center gap-2 bg-[hsl(var(--destructive))]/10 border border-[hsl(var(--destructive))]/30 rounded-sm px-3 py-2 mb-4">
                    <AlertCircle size={14} className="text-[hsl(var(--destructive))] shrink-0" />
                    <span className="text-xs text-[hsl(var(--destructive))]">{error}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wide mb-1.5">New Password</label>
                    <div className="relative">
                      <input
                        type={showPw ? 'text' : 'password'}
                        required
                        minLength={8}
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        placeholder="At least 8 characters"
                        className="w-full bg-[hsl(var(--background))] border border-[hsl(var(--border))] rounded-sm px-3 py-2.5 pr-10 text-sm text-foreground placeholder:text-[hsl(var(--muted-foreground))] focus:outline-none focus:border-[hsl(var(--primary))] transition-colors"
                      />
                      <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))] hover:text-foreground">
                        {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wide mb-1.5">Confirm Password</label>
                    <input
                      type={showPw ? 'text' : 'password'}
                      required
                      value={form.confirm}
                      onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                      placeholder="Repeat your new password"
                      className="w-full bg-[hsl(var(--background))] border border-[hsl(var(--border))] rounded-sm px-3 py-2.5 text-sm text-foreground placeholder:text-[hsl(var(--muted-foreground))] focus:outline-none focus:border-[hsl(var(--primary))] transition-colors"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading || !token}
                    className="w-full py-3 text-sm font-bold text-[hsl(var(--background))] bg-[hsl(var(--primary))] rounded-sm uppercase tracking-widest hover:brightness-110 transition-all disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
                    style={{ boxShadow: '0 0 20px hsl(var(--primary) / 0.3)' }}
                  >
                    {loading && <Loader2 size={16} className="animate-spin" />}
                    {loading ? 'Updating...' : 'Update Password'}
                  </button>
                </form>
              </>
            )}
          </div>
        </motion.div>
      </main>
    </>
  );
}
