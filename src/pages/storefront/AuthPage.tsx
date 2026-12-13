import React, { useState } from 'react';
import { Building2, CheckCircle2, Lock, Mail, Phone, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { validateGSTIN } from '../../utils/format';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

type AuthMode = 'login' | 'register' | 'forgot';

function mapFirebaseAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please check and try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completing.';
    case 'auth/operation-not-allowed':
      return 'Enable Email/Password or Google Sign-In in Firebase Console → Authentication → Sign-in method.';
    default:
      return (err as Error)?.message || 'Authentication failed. Please try again.';
  }
}

export const AuthPage: React.FC = () => {
  const { signInWithEmail, registerWithEmail, signInWithGoogle, sendResetPassword, navigate } = useApp();
  const [mode, setMode] = useState<AuthMode>('login');
  const [accountType, setAccountType] = useState<'Individual' | 'Business (B2B)'>('Individual');

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [gstin, setGstin] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!email.trim().includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'forgot') {
        await sendResetPassword(email);
        setSuccessMsg(`Password reset email sent to ${email}. Check your inbox to set a new password.`);
        return;
      }

      if (mode === 'register') {
        if (!name.trim() || password.length < 6) {
          setErrorMsg('Please provide your full name and a password of at least 6 characters.');
          return;
        }
        if (accountType === 'Business (B2B)') {
          if (!companyName.trim()) {
            setErrorMsg('Registered Company Name is required for B2B accounts.');
            return;
          }
          if (!validateGSTIN(gstin)) {
            setErrorMsg('Enter a valid 15-character Indian GSTIN (e.g., 36AABCD1429M1Z5).');
            return;
          }
        }
        await registerWithEmail({
          name,
          email,
          password,
          phone,
          accountType,
          companyName,
          gstin,
        });
        navigate('dashboard');
        return;
      }

      // Login
      if (password.length < 6) {
        setErrorMsg('Password must be at least 6 characters.');
        return;
      }
      await signInWithEmail(email, password);
      navigate('dashboard');
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setErrorMsg('');
    setLoading(true);
    try {
      await signInWithGoogle();
      navigate('dashboard');
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <div className="surface-card rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-1.5">
          <h1 className="font-display font-extrabold text-2xl">
            {mode === 'login' && 'Sign In to VRK Solutions'}
            {mode === 'register' && 'Create Retail or B2B Account'}
            {mode === 'forgot' && 'Reset Password'}
          </h1>
          <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
            Secured by Firebase Authentication · Syncs your orders, GSTIN & saved addresses
          </p>
        </div>

        {(mode === 'login' || mode === 'register') && (
          <div className="grid grid-cols-2 p-1 rounded-xl" style={{ backgroundColor: 'var(--bg-subtle)' }}>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className="py-2 rounded-lg text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: mode === 'login' ? 'var(--bg-surface)' : 'transparent',
                color: mode === 'login' ? 'var(--text-primary)' : 'var(--text-secondary)',
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className="py-2 rounded-lg text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: mode === 'register' ? 'var(--bg-surface)' : 'transparent',
                color: mode === 'register' ? 'var(--text-primary)' : 'var(--text-secondary)',
              }}
            >
              Create Account
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="p-3 rounded-xl text-xs font-medium" style={{ backgroundColor: 'var(--status-danger-bg)', color: 'var(--status-danger)' }}>
            {errorMsg}
          </div>
        )}
        {successMsg && (
          <div className="p-3 rounded-xl text-xs font-medium flex items-center gap-2" style={{ backgroundColor: 'var(--status-success-bg)', color: 'var(--status-success)' }}>
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div className="grid grid-cols-2 gap-2">
                {(['Individual', 'Business (B2B)'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setAccountType(t)}
                    className="p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                    style={{
                      borderColor: accountType === t ? 'var(--accent-secondary)' : 'var(--border-subtle)',
                      backgroundColor: accountType === t ? 'var(--accent-secondary-soft)' : 'transparent',
                      color: accountType === t ? 'var(--accent-secondary)' : 'var(--text-secondary)',
                    }}
                  >
                    {t === 'Business (B2B)' ? <Building2 className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                    {t}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Full Name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  leftIcon={<User className="w-4 h-4" />}
                />
                <Input
                  label="Phone Number"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  leftIcon={<Phone className="w-4 h-4" />}
                />
              </div>
              {accountType === 'Business (B2B)' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    label="Company Name"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Legal entity name"
                  />
                  <Input
                    label="15-Digit GSTIN"
                    required
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value.toUpperCase())}
                    placeholder="36AABCD1429M1Z5"
                  />
                </div>
              )}
            </>
          )}

          <Input
            label="Email Address"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            leftIcon={<Mail className="w-4 h-4" />}
          />

          {mode !== 'forgot' && (
            <Input
              label="Password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              leftIcon={<Lock className="w-4 h-4" />}
            />
          )}

          {mode === 'login' && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setMode('forgot');
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                className="text-xs font-medium hover:underline cursor-pointer"
                style={{ color: 'var(--accent-primary)' }}
              >
                Forgot password?
              </button>
            </div>
          )}

          <Button type="submit" fullWidth size="lg" loading={loading}>
            {mode === 'login' && 'Sign In'}
            {mode === 'register' && 'Create Account'}
            {mode === 'forgot' && 'Send Reset Email'}
          </Button>
        </form>

        {(mode === 'login' || mode === 'register') && (
          <>
            <div className="relative flex items-center justify-center text-xs" style={{ color: 'var(--text-muted)' }}>
              <span className="px-2 relative z-10" style={{ backgroundColor: 'var(--bg-surface)' }}>
                or continue with
              </span>
              <span className="absolute inset-x-0 h-px" style={{ backgroundColor: 'var(--border-subtle)' }} />
            </div>
            <Button variant="outline" fullWidth disabled={loading} onClick={handleGoogle}>
              Continue with Google
            </Button>
          </>
        )}

        {mode === 'forgot' && (
          <div className="text-center">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
              }}
              className="text-xs hover:underline cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              ← Back to Sign In
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
