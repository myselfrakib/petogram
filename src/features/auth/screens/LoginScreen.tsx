import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Input } from '../../../components/ui';
import { useAppStore } from '../../../store/useAppStore';

export function LoginScreen() {
  const navigate = useNavigate();
  const loginDemo = useAppStore((s) => s.loginDemo);
  const showToast = useAppStore((s) => s.showToast);

  const [mode, setMode] = useState<'phone' | 'otp' | 'email'>('phone');
  const [phone, setPhone] = useState('+91 98300 12345');
  const [otp, setOtp] = useState('123456');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [timer, setTimer] = useState(30);

  useEffect(() => {
    if (mode !== 'otp' || timer <= 0) return;
    const id = setInterval(() => setTimer((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(id);
  }, [mode, timer]);

  const handleCompleteAuth = () => {
    loginDemo();
    showToast('Signed in to Petogram!', 'success');
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col gap-3.5 p-6 bg-[var(--bg)]">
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
          <Button
            fullWidth
            onClick={() => {
              setTimer(30);
              setMode('otp');
            }}
          >
            Send OTP
          </Button>
          <Button
            variant="outline"
            fullWidth
            onClick={handleCompleteAuth}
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
          />
          <Button fullWidth onClick={handleCompleteAuth}>
            Verify &amp; continue
          </Button>
          <div className="flex justify-between items-center text-[13px]">
            <button
              type="button"
              disabled={timer > 0}
              onClick={() => {
                setTimer(30);
                showToast('OTP resent');
              }}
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
          <Button fullWidth onClick={handleCompleteAuth}>
            Sign in
          </Button>
          <div className="flex justify-between">
            <button
              type="button"
              onClick={() => showToast('Password reset link sent to your email')}
              className="min-h-[44px] text-[13px] font-semibold text-[var(--muted)] cursor-pointer"
            >
              Forgot password?
            </button>
            <button
              type="button"
              onClick={() => setMode('phone')}
              className="min-h-[44px] text-[13px] font-semibold text-[var(--primary-text)] cursor-pointer"
            >
              Use phone OTP
            </button>
          </div>
        </>
      )}

      <p className="mt-auto text-center text-[12px] text-[var(--muted)]">
        By continuing you accept the Terms and Privacy Policy.
      </p>
    </div>
  );
}

