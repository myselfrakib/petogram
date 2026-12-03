import { useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  RecaptchaVerifier,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signInWithPopup,
  type ConfirmationResult,
} from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { Button, Input } from '../../../components/ui';
import { auth, googleProvider } from '../../../lib/firebase';
import { useAppStore } from '../../../store/useAppStore';

export function LoginScreen() {
  const navigate = useNavigate();
  const showToast = useAppStore((s) => s.showToast);

  const [mode, setMode] = useState<'phone' | 'otp' | 'email'>('phone');
  const [phone, setPhone] = useState('+91 98300 12345');
  const [otp, setOtp] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(30);

  const confirmRef = useRef<ConfirmationResult | null>(null);
  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);

  useEffect(() => {
    if (mode !== 'otp' || timer <= 0) return;
    const id = setInterval(() => setTimer((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(id);
  }, [mode, timer]);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in with Google!', 'success');
      navigate('/');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Google sign-in failed';
      showToast(msg, 'alert');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    setLoading(true);
    try {
      if (!recaptchaRef.current) {
        recaptchaRef.current = new RecaptchaVerifier(
          auth,
          'recaptcha-container',
          { size: 'invisible' }
        );
      }
      const formatted = phone.replace(/\s+/g, '');
      confirmRef.current = await signInWithPhoneNumber(
        auth,
        formatted,
        recaptchaRef.current
      );
      setTimer(30);
      setMode('otp');
      showToast('OTP sent!', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not send OTP';
      showToast(msg, 'alert');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!confirmRef.current) return;
    setLoading(true);
    try {
      await confirmRef.current.confirm(otp.trim());
      showToast('Phone verified! Welcome to Petogram.', 'success');
      navigate('/');
    } catch {
      showToast('Invalid OTP code', 'alert');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async () => {
    if (!email.trim() || !password) return;
    setLoading(true);
    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
        showToast('Account created!', 'success');
        navigate('/onboarding');
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        showToast('Signed in to Petogram!', 'success');
        navigate('/');
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Email authentication failed';
      showToast(msg, 'alert');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      showToast('Enter your email above first', 'alert');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      showToast('Password reset email sent!', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not send reset email';
      showToast(msg, 'alert');
    }
  };

  return (
    <div className="min-h-screen flex flex-col gap-3.5 p-6 bg-[var(--bg)]">
      <div id="recaptcha-container" />

      <div className="h-[220px] rounded-[24px] bg-[#E9C9A8] flex items-center justify-center">
        <svg
          width="110"
          height="110"
          viewBox="0 0 24 24"
          fill="#8A5A36"
          aria-hidden="true"
        >
          <ellipse cx="12" cy="16" rx="5" ry="4" />
          <circle cx="5" cy="10" r="2.2" />
          <circle cx="9.5" cy="6" r="2.2" />
          <circle cx="14.5" cy="6" r="2.2" />
          <circle cx="19" cy="10" r="2.2" />
        </svg>
      </div>

      <h1 className="font-heading font-extrabold text-[28px] leading-tight">
        Your pet has a life worth sharing
      </h1>

      {mode === 'phone' && (
        <>
          <Input
            label="Phone number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91"
          />
          <Button fullWidth disabled={loading} onClick={handleSendOtp}>
            {loading ? 'Sending...' : 'Send OTP'}
          </Button>
          <Button
            variant="outline"
            fullWidth
            disabled={loading}
            onClick={handleGoogleSignIn}
          >
            Continue with Google
          </Button>
          <Button
            variant="outline"
            fullWidth
            onClick={() => setMode('email')}
          >
            Use email
          </Button>
        </>
      )}

      {mode === 'otp' && (
        <>
          <Input
            label={`Enter 6-digit OTP sent to ${phone}`}
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            maxLength={6}
            placeholder="123456"
          />
          <Button
            fullWidth
            disabled={loading || otp.trim().length < 6}
            onClick={handleVerifyOtp}
          >
            {loading ? 'Verifying...' : 'Verify & continue'}
          </Button>
          <div className="flex justify-between items-center text-[13px]">
            <button
              type="button"
              disabled={timer > 0 || loading}
              onClick={handleSendOtp}
              className="min-h-[44px] font-semibold text-[var(--primary-text)] disabled:opacity-50 cursor-pointer"
            >
              {timer > 0 ? `Resend in ${timer}s` : 'Resend OTP'}
            </button>
            <button
              type="button"
              onClick={() => setMode('phone')}
              className="min-h-[44px] font-semibold text-[var(--muted)] cursor-pointer"
            >
              Change number
            </button>
          </div>
          <Button
            variant="secondary"
            fullWidth
            onClick={() => navigate('/onboarding')}
          >
            New user? Start onboarding
          </Button>
        </>
      )}

      {mode === 'email' && (
        <>
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
          <Button fullWidth disabled={loading} onClick={handleEmailAuth}>
            {loading
              ? 'Please wait...'
              : isSignUp
              ? 'Create account'
              : 'Sign in'}
          </Button>
          <div className="flex justify-between">
            <button
              type="button"
              onClick={() => setIsSignUp((s) => !s)}
              className="min-h-[44px] text-[13px] font-semibold text-[var(--primary-text)] cursor-pointer"
            >
              {isSignUp ? 'Already have an account?' : 'Create new account'}
            </button>
            <button
              type="button"
              onClick={handleForgotPassword}
              className="min-h-[44px] text-[13px] font-semibold text-[var(--muted)] cursor-pointer"
            >
              Forgot password?
            </button>
          </div>
          <Button variant="ghost" fullWidth onClick={() => setMode('phone')}>
            Back to phone / Google
          </Button>
        </>
      )}

      <div className="mt-auto pt-2 flex items-end justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate('/adminlogin')}
          className="min-h-[44px] text-[12px] font-semibold text-[var(--muted)] hover:text-[var(--text)] cursor-pointer shrink-0"
        >
          Admin login
        </button>
        <p className="text-right text-[12px] text-[var(--muted)]">
          By continuing you accept the Terms and Privacy Policy.
        </p>
      </div>
    </div>
  );
}
