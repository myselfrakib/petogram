import { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { ArrowLeft, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button, IconButton, Input } from '../../../components/ui';
import { auth, db } from '../../../lib/firebase';
import { useAppStore } from '../../../store/useAppStore';

export function AdminLoginScreen() {
  const navigate = useNavigate();
  const setFirebaseUser = useAppStore((s) => s.setFirebaseUser);
  const showToast = useAppStore((s) => s.showToast);

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    setLoading(true);
    try {
      if (isSignUp) {
        const cred = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
        await setDoc(doc(db, 'admins', cred.user.uid), {
          isAdmin: false,
          email: cred.user.email || email.trim(),
          createdAtMs: Date.now(),
        });
        await signOut(auth);
        showToast('Admin request submitted. Pending approval.', 'success');
        setIsSignUp(false);
        setPassword('');
      } else {
        const cred = await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
        const adminSnap = await getDoc(doc(db, 'admins', cred.user.uid));
        const approved =
          adminSnap.exists() && adminSnap.data()?.isAdmin === true;

        if (!approved) {
          await signOut(auth);
          showToast('Account is pending approval or not authorized.', 'alert');
          return;
        }

        setFirebaseUser({
          uid: cred.user.uid,
          name: cred.user.displayName,
          phone: cred.user.phoneNumber,
          photo: cred.user.photoURL,
          isAdmin: true,
        });
        showToast('Signed in to Admin Dashboard', 'success');
        navigate('/admin');
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Authentication failed';
      showToast(msg, 'alert');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col gap-4 p-6 bg-[var(--bg)]">
      <div className="flex items-center gap-3">
        <IconButton aria-label="Back to login" onClick={() => navigate('/login')}>
          <ArrowLeft size={20} />
        </IconButton>
        <div className="flex items-center gap-2 font-heading font-extrabold text-[22px]">
          <Shield size={22} className="text-[var(--primary-text)]" />
          <span>{isSignUp ? 'Sign up as Admin' : 'Admin Login'}</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5 pt-4">
        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@example.com"
          required
        />
        <Input
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          required
        />

        <Button type="submit" fullWidth disabled={loading} className="mt-2">
          {loading
            ? 'Please wait...'
            : isSignUp
            ? 'Sign up as Admin'
            : 'Sign in'}
        </Button>

        <button
          type="button"
          onClick={() => setIsSignUp((v) => !v)}
          className="min-h-[44px] text-[13px] font-semibold text-[var(--primary-text)] cursor-pointer"
        >
          {isSignUp
            ? 'Already registered? Sign in'
            : 'Need an admin account? Sign up as Admin'}
        </button>
      </form>
    </div>
  );
}

