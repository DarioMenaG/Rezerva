import React, { useState } from 'react';
import { 
  signInWithPopup,
  GoogleAuthProvider,
  User
} from 'firebase/auth';
import { auth, db } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { Stethoscope, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';

export const Auth: React.FC<{ onAuth: (user: User) => void }> = ({ onAuth }) => {
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      const res = await signInWithPopup(auth, provider);
      const user = res.user;
      
      // Check if doctor profile exists
      const docRef = doc(db, 'doctors', user.uid);
      const docSnap = await getDoc(docRef);
      
      if (!docSnap.exists()) {
        await setDoc(docRef, {
          id: user.uid,
          name: user.displayName || 'Doctor',
          email: user.email,
          specialty: 'medical',
          clinicName: 'My Clinic',
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          workingHours: {
            mon: { start: '09:00', end: '17:00', active: true },
            tue: { start: '09:00', end: '17:00', active: true },
            wed: { start: '09:00', end: '17:00', active: true },
            thu: { start: '09:00', end: '17:00', active: true },
            fri: { start: '09:00', end: '17:00', active: true },
            sat: { start: '09:00', end: '12:00', active: false },
            sun: { start: '09:00', end: '12:00', active: false },
          }
        });
        toast.success('Welcome to Rezerva, Doctor!');
      } else {
        toast.success('Welcome back, Doctor!');
      }
      onAuth(user);
    } catch (error: any) {
      console.error(error);
      if (error.code === 'auth/popup-blocked') {
        toast.error('Popup blocked! Please allow popups for this site.');
      } else {
        toast.error(error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-main p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary text-white mb-4 shadow-lg shadow-primary/30">
            <Stethoscope size={32} />
          </div>
          <h1 className="text-3xl font-display font-bold text-text-main">Rezerva</h1>
          <p className="text-text-muted mt-2">AI-Powered Practice Management</p>
        </div>

        <div className="card p-8">
          <h2 className="text-xl font-semibold mb-6 text-center">Doctor Portal</h2>
          <p className="text-text-muted text-sm text-center mb-8">
            Sign in with your professional Google account to manage your practice.
          </p>
          
          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 py-3 px-4 border border-border rounded-xl font-medium hover:bg-gray-50 transition-all disabled:opacity-50"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
                <span>Continue with Google</span>
              </>
            )}
          </button>

          <div className="mt-8 pt-6 border-t border-border">
            <div className="flex items-center gap-2 text-xs text-text-muted justify-center">
              <ArrowRight size={14} className="text-primary" />
              <span>Secure HIPAA-compliant authentication</span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
