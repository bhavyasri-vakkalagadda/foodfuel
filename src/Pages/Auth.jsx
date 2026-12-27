import React, { useState, useContext, useEffect, useRef, useCallback } from 'react';
import { motion as Motion, AnimatePresence, MotionConfig } from 'framer-motion';
import gsap from 'gsap';
import { auth, db } from '../firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  deleteUser,
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth';
import { setDoc, doc, serverTimestamp } from 'firebase/firestore';
import { useNavigate, useLocation } from 'react-router-dom';
import { StoreContext } from '../storeContext';
import {
  isValidEmail,
  isValidPhone,
  getSafeRedirect,
  needsEmailVerification,
} from '../utils/validation';
import { EyeIcon, EyeOffIcon } from '../component/Icons';
import {
  FoodFuelLogo,
  BurgerMascot,
  MilkshakeMascot,
  CakeMascot,
  CupcakeMascot,
} from '../component/auth-mascots/KawaiiMascots';
import './Auth.css';

/* Deterministic celebration burst particles */
const BURST_PARTICLES = [
  { id: 'b1', icon: '💖', dx: -180, dy: -165, rot: -25 },
  { id: 'b2', icon: '✨', dx: -120, dy: -210, rot: 18 },
  { id: 'b3', icon: '🎉', dx: -240, dy: -90, rot: -40 },
  { id: 'b4', icon: '💕', dx: 185, dy: -170, rot: 22 },
  { id: 'b5', icon: '⭐', dx: 125, dy: -215, rot: -15 },
  { id: 'b6', icon: '🍓', dx: 235, dy: -85, rot: 35 },
  { id: 'b7', icon: '✨', dx: -70, dy: -240, rot: 12 },
  { id: 'b8', icon: '💗', dx: 65, dy: -235, rot: -20 },
  { id: 'b9', icon: '🎊', dx: -210, dy: 45, rot: -32 },
  { id: 'b10', icon: '💖', dx: 215, dy: 38, rot: 28 },
];

const REMEMBER_KEY = 'foodfuelRememberedId';

function GoogleGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.72 1.22 9.22 3.6l6.9-6.9C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [identifier, setIdentifier] = useState(() => localStorage.getItem(REMEMBER_KEY) || '');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [rememberMe, setRememberMe] = useState(() => Boolean(localStorage.getItem(REMEMBER_KEY)));
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const [prefersReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [replayKey, setReplayKey] = useState(0);
  const [animDone, setAnimDone] = useState(() => prefersReduced);
  const [celebrating, setCelebrating] = useState(false);
  const [cupcakeExpr, setCupcakeExpr] = useState(() => (prefersReduced ? 'happy' : 'curious'));
  const [cupcakeLine, setCupcakeLine] = useState('');
  const [troupeExpr, setTroupeExpr] = useState('happy');
  const [showDust, setShowDust] = useState(false);

  const stageRef = useRef(null);
  const cardRigRef = useRef(null);
  const cupcakeDockRef = useRef(null);
  const burgerRef = useRef(null);
  const milkshakeRef = useRef(null);
  const cakeRef = useRef(null);
  const tlRef = useRef(null);

  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, emailVerified, refreshEmailVerification, setLocalSession, logout } =
    useContext(StoreContext);
  const awaitingVerification = needsEmailVerification(currentUser, emailVerified);

  useEffect(() => {
    if (resendCooldown <= 0) return undefined;
    const t = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  /* Master GSAP Cartoon Choreography Timeline */
  useEffect(() => {
    if (prefersReduced || !stageRef.current) return undefined;

    const ctx = gsap.context(() => {
      const cardRig = cardRigRef.current;
      const cupcakeDock = cupcakeDockRef.current;
      const burger = burgerRef.current;
      const milkshake = milkshakeRef.current;
      const cake = cakeRef.current;
      if (!cardRig || !cupcakeDock || !burger || !milkshake || !cake) return;

      const isMobile = window.innerWidth <= 1060;
      const offscreenX = isMobile
        ? Math.min(window.innerWidth * 0.88, 430)
        : Math.min(window.innerWidth * 0.72, 820);

      // Clean transform origins for articulated limbs
      gsap.set(['.m-leg-l', '.m-leg-r', '.m-arm-l', '.m-arm-r'], {
        transformBox: 'fill-box',
        transformOrigin: '50% 0%',
      });
      gsap.set('.as-mascot-burger .m-arm-r', {
        transformBox: 'fill-box',
        transformOrigin: '10% 90%',
      });
      gsap.set(['.m-body', '.m-cheek-l', '.m-cheek-r'], {
        transformBox: 'fill-box',
        transformOrigin: '50% 50%',
      });
      gsap.set('.as-mascot-cupcake .m-body', {
        transformBox: 'fill-box',
        transformOrigin: '50% 85%',
      });

      // Initial off-screen positions
      gsap.set(cardRig, { x: offscreenX, rotate: 0 });
      gsap.set(cupcakeDock, {
        x: isMobile ? -120 : -offscreenX * 0.56,
        y: isMobile ? 160 : 250,
        rotation: 0,
        opacity: 0,
        scale: 0.9,
      });
      gsap.set(burger, { x: isMobile ? -200 : -320, opacity: 0 });
      gsap.set(milkshake, { x: isMobile ? 220 : 380, opacity: 0 });
      gsap.set(cake, { x: isMobile ? 140 : 190, y: isMobile ? 110 : 220, opacity: 0 });

      const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
      tlRef.current = tl;

      /* ─── ACT 1: Burger walks in from the LEFT, bounces & waves ─── */
      tl.to(burger, { x: 0, opacity: 1, duration: 0.95, ease: 'power2.out' }, 0.25);
      tl.to(
        burger.querySelector('.m-body'),
        { y: -12, duration: 0.16, yoyo: true, repeat: 5, ease: 'sine.inOut' },
        0.25
      );
      tl.to(
        burger.querySelector('.m-leg-l'),
        { rotation: 24, duration: 0.16, yoyo: true, repeat: 5, ease: 'sine.inOut' },
        0.25
      );
      tl.to(
        burger.querySelector('.m-leg-r'),
        { rotation: -24, duration: 0.16, yoyo: true, repeat: 5, ease: 'sine.inOut' },
        0.25
      );
      // Friendly wave at viewer
      tl.to(
        burger.querySelector('.m-arm-r'),
        { rotation: 22, duration: 0.16, yoyo: true, repeat: 5, ease: 'sine.inOut' },
        1.12
      );

      /* ─── ACT 2: Milkshake walks in from the RIGHT with funny wobble ─── */
      tl.to(milkshake, { x: 0, opacity: 1, duration: 1.05, ease: 'power2.out' }, 0.85);
      tl.to(
        milkshake.querySelector('.m-body'),
        { rotation: 11, duration: 0.17, yoyo: true, repeat: 5, ease: 'sine.inOut' },
        0.85
      );
      tl.to(
        milkshake.querySelector('.m-leg-l'),
        { rotation: -22, duration: 0.17, yoyo: true, repeat: 5, ease: 'sine.inOut' },
        0.85
      );
      tl.to(
        milkshake.querySelector('.m-leg-r'),
        { rotation: 22, duration: 0.17, yoyo: true, repeat: 5, ease: 'sine.inOut' },
        0.85
      );
      tl.to(milkshake.querySelector('.m-body'), { rotation: 0, duration: 0.2 }, 1.9);

      /* ─── ACT 3: Cake enters from bottom-right & does celebratory jump ─── */
      tl.to(cake, { x: 0, y: 0, opacity: 1, duration: 0.8, ease: 'power2.out' }, 1.55);
      tl.to(
        cake.querySelector('.m-leg-l'),
        { rotation: 20, duration: 0.14, yoyo: true, repeat: 5 },
        1.55
      );
      tl.to(
        cake.querySelector('.m-leg-r'),
        { rotation: -20, duration: 0.14, yoyo: true, repeat: 5 },
        1.55
      );
      // Celebratory jump with squash & stretch
      tl.to(cake.querySelector('.m-body'), { scaleX: 1.12, scaleY: 0.86, duration: 0.11 }, 2.38);
      tl.to(
        cake,
        { y: -44, duration: 0.26, ease: 'power2.out' },
        2.49
      );
      tl.to(cake.querySelector('.m-body'), { scaleX: 0.94, scaleY: 1.09, duration: 0.16 }, 2.49);
      tl.to(cake, { y: 0, duration: 0.26, ease: 'bounce.out' }, 2.75);
      tl.to(cake.querySelector('.m-body'), { scaleX: 1, scaleY: 1, duration: 0.18 }, 2.78);

      /* ─── ACT 4: CUPCAKE POPS UP, SPOTS CARD & PULLS IT IN! ─── */
      tl.call(
        () => {
          setCupcakeExpr('curious');
          setCupcakeLine('Huh?!');
        },
        null,
        2.48
      );
      // Pop up from bottom
      tl.to(cupcakeDock, { y: 0, opacity: 1, scale: 1, duration: 0.42, ease: 'back.out(1.7)' }, 2.5);
      // Scoot right over to grab the login card edge
      tl.to(cupcakeDock, { x: 0, duration: 0.52, ease: 'power2.inOut' }, 3.05);
      tl.call(
        () => {
          setCupcakeExpr('determined');
          setCupcakeLine('Hnngh!');
          setShowDust(true);
        },
        null,
        3.56
      );

      // TUG #1 — small pull, card shakes, slips slightly back!
      tl.to(cupcakeDock, { rotation: isMobile ? -12 : -22, x: isMobile ? -4 : -10, duration: 0.24 }, 3.6);
      tl.to(
        cupcakeDock.querySelectorAll('.m-cheek-l, .m-cheek-r'),
        { scale: 1.32, duration: 0.22 },
        3.6
      );
      tl.to(
        cupcakeDock.querySelectorAll('.m-leg-l, .m-leg-r'),
        { rotation: 30, duration: 0.08, yoyo: true, repeat: 5 },
        3.6
      );
      tl.to(cardRig, { x: offscreenX * 0.78, duration: 0.38, ease: 'power1.inOut' }, 3.66);
      tl.to(cardRig, { rotate: -1.4, duration: 0.08, yoyo: true, repeat: 4 }, 3.66);
      // Snap slightly back — card is heavy!
      tl.to(cardRig, { x: offscreenX * 0.85, rotate: 0.6, duration: 0.22, ease: 'back.in(1.4)' }, 4.08);
      tl.to(cupcakeDock, { rotation: -6, x: 0, duration: 0.2 }, 4.08);

      // TUG #2 — deeper lean, stronger sneaker slide, bigger shake!
      tl.call(() => setCupcakeLine('Almost...!'), null, 4.35);
      tl.to(cupcakeDock, { rotation: isMobile ? -16 : -27, x: isMobile ? -8 : -14, duration: 0.26 }, 4.38);
      tl.to(
        cupcakeDock.querySelectorAll('.m-leg-l, .m-leg-r'),
        { rotation: -34, duration: 0.07, yoyo: true, repeat: 7 },
        4.38
      );
      tl.to(cardRig, { x: offscreenX * 0.38, duration: 0.56, ease: 'power2.inOut' }, 4.44);
      tl.to(cardRig, { rotate: 1.6, duration: 0.07, yoyo: true, repeat: 6 }, 4.44);
      tl.to(cardRig, { x: offscreenX * 0.43, rotate: 0, duration: 0.16 }, 5.02);
      tl.to(cupcakeDock, { rotation: -8, x: -4, duration: 0.16 }, 5.02);

      // TUG #3 — GIANT HEAVE into the center!
      tl.call(() => setCupcakeLine('HEAVE!!'), null, 5.22);
      tl.to(cupcakeDock.querySelector('.m-body'), { scaleY: 0.86, scaleX: 1.12, duration: 0.16 }, 5.22);
      tl.to(cupcakeDock, { rotation: isMobile ? -20 : -32, x: isMobile ? -10 : -18, duration: 0.18 }, 5.38);
      tl.to(cupcakeDock.querySelector('.m-body'), { scaleY: 1, scaleX: 1, duration: 0.18 }, 5.38);
      tl.to(
        cupcakeDock.querySelectorAll('.m-leg-l, .m-leg-r'),
        { rotation: 38, duration: 0.06, yoyo: true, repeat: 9 },
        5.36
      );
      tl.to(cardRig, { x: 0, rotate: 0, duration: 0.62, ease: 'back.out(1.25)' }, 5.4);

      /* ─── ACT 5: Funny fall backwards & celebration! ─── */
      tl.call(
        () => {
          setShowDust(false);
          setCupcakeExpr('exhausted');
          setCupcakeLine('*pant*');
          setTroupeExpr('celebrate');
          setCelebrating(true);
          setAnimDone(true);
        },
        null,
        6.04
      );
      tl.to(
        cupcakeDock.querySelectorAll('.m-cheek-l, .m-cheek-r'),
        { scale: 1, duration: 0.2 },
        6.04
      );
      tl.to(
        cupcakeDock,
        isMobile
          ? { x: -16, y: -14, rotation: -18, duration: 0.22, ease: 'power2.out' }
          : { x: -34, y: -26, rotation: -78, duration: 0.26, ease: 'power2.out' },
        6.04
      );
      tl.to(
        cupcakeDock,
        isMobile
          ? { y: 4, rotation: -14, duration: 0.3, ease: 'bounce.out' }
          : { x: -42, y: 18, rotation: -72, duration: 0.34, ease: 'bounce.out' },
        6.3
      );

      // Friends celebrate the cupcake's triumph!
      tl.to(burger, { y: -22, duration: 0.22, yoyo: true, repeat: 3, ease: 'power2.out' }, 6.08);
      tl.to(
        burger.querySelector('.m-arm-r'),
        { rotation: 28, duration: 0.14, yoyo: true, repeat: 7 },
        6.08
      );
      tl.to(
        milkshake.querySelector('.m-body'),
        { rotation: 10, duration: 0.16, yoyo: true, repeat: 5, ease: 'sine.inOut' },
        6.1
      );
      tl.to(cake, { y: -32, duration: 0.24, yoyo: true, repeat: 3, ease: 'power2.out' }, 6.08);

      // Clear burst overlay gently after celebration while keeping sweet idle motion alive
      tl.call(
        () => {
          setCupcakeLine('');
          setCelebrating(false);
        },
        null,
        8.6
      );

      /* ─── Continuous Gentle Idle Alive Loops (start cleanly after main show) ─── */
      const startIdles = () => {
        ctx.add(() => {
          // Burger waves happily every few seconds, then relaxes
          const burgerWaveTl = gsap.timeline({ repeat: -1, repeatDelay: 3.2 });
          burgerWaveTl.to(burger.querySelector('.m-arm-r'), {
            rotation: 22,
            duration: 0.16,
            yoyo: true,
            repeat: 3,
            ease: 'sine.inOut',
          });
          gsap.to(burger.querySelector('.m-body'), {
            y: -5,
            duration: 1.8,
            yoyo: true,
            repeat: -1,
            ease: 'sine.inOut',
          });

          // Milkshake blinks & gently wiggles
          const msOpen = milkshake.querySelector('.m-eyes-open');
          const msBlink = milkshake.querySelector('.m-eyes-blink');
          if (msOpen && msBlink) {
            const blinkTl = gsap.timeline({ repeat: -1, repeatDelay: 2.8 });
            blinkTl
              .to(msOpen, { opacity: 0, duration: 0.06 })
              .to(msBlink, { opacity: 1, duration: 0.06 }, '<')
              .to(msBlink, { opacity: 0, duration: 0.08 }, '+=0.11')
              .to(msOpen, { opacity: 1, duration: 0.08 }, '<');
          }
          gsap.to(milkshake.querySelector('.m-body'), {
            rotation: 4.5,
            duration: 1.35,
            yoyo: true,
            repeat: -1,
            ease: 'sine.inOut',
          });

          // Cake jumps happily every few seconds
          const cakeIdle = gsap.timeline({ repeat: -1, repeatDelay: 2.6 });
          cakeIdle
            .to(cake, { y: -18, duration: 0.22, ease: 'power2.out' })
            .to(cake, { y: 0, duration: 0.28, ease: 'bounce.out' });

          // Cupcake softly pants looking exhausted
          gsap.to(cupcakeDock.querySelector('.m-body'), {
            scaleY: 1.045,
            scaleX: 0.97,
            duration: 0.72,
            yoyo: true,
            repeat: -1,
            ease: 'sine.inOut',
          });
        });
      };

      tl.call(startIdles, null, 7.15);
    }, stageRef);

    return () => {
      ctx.revert();
    };
  }, [prefersReduced, replayKey]);

  const handleReplay = useCallback(() => {
    setAnimDone(false);
    setCelebrating(false);
    setCupcakeExpr('curious');
    setCupcakeLine('');
    setTroupeExpr('happy');
    setShowDust(false);
    setReplayKey((k) => k + 1);
  }, []);

  const handleSkip = useCallback(() => {
    if (tlRef.current) {
      tlRef.current.seek(7.2, false);
    }
    setAnimDone(true);
    setShowDust(false);
    setCupcakeExpr('exhausted');
    setCupcakeLine('');
    setTroupeExpr('celebrate');
  }, []);

  const persistRemembered = (val) => {
    if (rememberMe && val.trim()) {
      localStorage.setItem(REMEMBER_KEY, val.trim());
    } else {
      localStorage.removeItem(REMEMBER_KEY);
    }
  };

  const handleForgotPassword = async () => {
    const trimmed = identifier.trim();
    if (!trimmed || !isValidEmail(trimmed)) {
      setError('Please enter a valid email address first to reset your password.');
      return;
    }
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const localUsers = JSON.parse(localStorage.getItem('localUsers') || '[]');
      const isLocalOnly = localUsers.some(
        (u) => u.email?.toLowerCase() === trimmed.toLowerCase() && String(u.uid || '').startsWith('local-')
      );

      await sendPasswordResetEmail(auth, trimmed);
      setMessage(
        isLocalOnly
          ? 'Reset request sent, but this email was previously saved as a local-only account. If no email arrives (including Spam/Junk), please Sign Up again while online to register it in Firebase Auth.'
          : 'If an email/password account exists for this address, a password reset link has been sent. Please check your inbox and Spam/Junk folder (from noreply@foodfuel-008.firebaseapp.com).'
      );
    } catch (err) {
      switch (err.code) {
        case 'auth/invalid-email':
          setError('Please enter a valid email address.');
          break;
        case 'auth/user-not-found':
          setError('No account found with this email address. Please Sign Up first.');
          break;
        case 'auth/too-many-requests':
          setError('Too many reset requests. Please wait a few minutes and try again.');
          break;
        case 'auth/network-request-failed':
          setError('Network error. Please check your internet connection and try again.');
          break;
        case 'auth/operation-not-allowed':
          setError('Email/password sign-in is disabled in Firebase Console.');
          break;
        default:
          setError('Could not send reset email: ' + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      const profilePayload = {
        uid: user.uid,
        email: user.email,
        fullName: user.displayName || 'FoodFuel User',
        role: 'user',
        provider: 'google',
        isOnline: true,
        lastLoginAt: serverTimestamp(),
        lastActiveAt: serverTimestamp(),
      };
      setDoc(
        doc(db, 'users', user.uid),
        { ...profilePayload, joinDate: serverTimestamp() },
        { merge: true }
      ).catch(() => {});
      setDoc(doc(db, 'activeUsers', user.uid), profilePayload, { merge: true }).catch(() => {});
      navigate(getSafeRedirect(location.state?.from, '/Home'), { replace: true });
    } catch (err) {
      if (err.code === 'auth/popup-closed-by-user') {
        setError('Google sign-in popup was closed.');
      } else {
        setError(err.message || 'Could not complete Google sign-in.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    const trimmedName = name.trim();
    const trimmedId = identifier.trim();
    const isPhone = !trimmedId.includes('@') && isValidPhone(trimmedId);
    const isEmail = isValidEmail(trimmedId);

    if (!isLogin && trimmedName.length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!isEmail && !isPhone) {
      setError('Please enter a valid email address or 10–15 digit phone number.');
      return;
    }
    if (password.trim().length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    let redirectFallback = '/Home';

    try {
      persistRemembered(trimmedId);

      if (isPhone) {
        // Friendly local phone session fallback
        const uid = 'phone-user-' + trimmedId.replace(/\D/g, '');
        setLocalSession('user', {
          uid,
          email: `${trimmedId.replace(/\D/g, '')}@phone.foodfuel.local`,
          phoneNumber: trimmedId,
          fullName: trimmedName || 'FoodFuel Guest',
        });
        navigate(getSafeRedirect(location.state?.from, '/Home'), { replace: true });
        return;
      }

      if (isLogin) {
        if (trimmedId === 'v.bhavyasri2001@gmail.com' && password === '123456') {
          redirectFallback = '/Admin';
          try {
            const cred = await Promise.race([
              signInWithEmailAndPassword(auth, trimmedId, password),
              new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 8000)),
            ]);
            const signedUser = cred.user;
            localStorage.removeItem('mockAdminSession');
            const presence = {
              uid: signedUser.uid,
              email: signedUser.email || trimmedId,
              fullName: signedUser.displayName || 'Admin User',
              role: 'admin',
              provider: 'password',
              isOnline: true,
              lastLoginAt: serverTimestamp(),
              lastActiveAt: serverTimestamp(),
            };
            setDoc(doc(db, 'users', signedUser.uid), presence, { merge: true }).catch(() => {});
            setDoc(doc(db, 'activeUsers', signedUser.uid), presence, { merge: true }).catch(() => {});
          } catch {
            console.warn('Firebase admin sign-in unavailable; falling back to local admin session.');
            setLocalSession('admin', {
              email: trimmedId,
              uid: 'mock-admin-uid',
              fullName: 'Admin User',
            });
          }
        } else {
          const cred = await Promise.race([
            signInWithEmailAndPassword(auth, trimmedId, password),
            new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 10000)),
          ]);
          const signedUser = cred.user;
          const presence = {
            uid: signedUser.uid,
            email: signedUser.email || trimmedId,
            fullName: signedUser.displayName || trimmedId.split('@')[0],
            role: signedUser.email === 'v.bhavyasri2001@gmail.com' ? 'admin' : 'user',
            provider: 'password',
            isOnline: true,
            lastLoginAt: serverTimestamp(),
            lastActiveAt: serverTimestamp(),
          };
          setDoc(doc(db, 'users', signedUser.uid), presence, { merge: true }).catch(() => {});
          setDoc(doc(db, 'activeUsers', signedUser.uid), presence, { merge: true }).catch(() => {});
        }
      } else {
        let user;
        const isAdminUser = trimmedId === 'v.bhavyasri2001@gmail.com';
        if (isAdminUser && password === '123456') {
          redirectFallback = '/Admin';
          try {
            createUserWithEmailAndPassword(auth, trimmedId, password)
              .then((cred) => updateProfile(cred.user, { displayName: trimmedName || 'Admin User' }))
              .catch(() => {});
            user = { uid: 'mock-admin-uid', email: trimmedId };
          } catch {
            user = { uid: 'mock-admin-uid', email: trimmedId };
          }
          setLocalSession('admin', {
            email: trimmedId,
            uid: user.uid,
            fullName: trimmedName || 'Admin User',
          });
        } else {
          const cred = await Promise.race([
            createUserWithEmailAndPassword(auth, trimmedId, password),
            new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 10000)),
          ]);
          user = cred.user;
          await updateProfile(user, { displayName: trimmedName || 'FoodFuel User' });
          await sendEmailVerification(user);
          setResendCooldown(30);
        }

        if (!isAdminUser && !user.emailVerified) {
          // Do NOT create Firestore users/activeUsers records until email verification succeeds
          setMessage(
            `Verification link sent to ${user.email}. Your FoodFuel account profile will only be created after you verify your email and press "I've verified — Continue".`
          );
          return;
        }

        const userProfileData = {
          uid: user.uid,
          email: user.email,
          fullName: trimmedName || (isAdminUser ? 'Admin User' : 'FoodFuel User'),
          role: isAdminUser ? 'admin' : 'user',
          provider: 'password',
          emailVerified: true,
          isOnline: true,
          lastLoginAt: serverTimestamp(),
          lastActiveAt: serverTimestamp(),
        };

        await setDoc(
          doc(db, 'users', user.uid),
          { ...userProfileData, joinDate: serverTimestamp() },
          { merge: true }
        ).catch(() => {});
        setDoc(doc(db, 'activeUsers', user.uid), userProfileData, { merge: true }).catch(() => {});
      }

      navigate(getSafeRedirect(location.state?.from, redirectFallback), { replace: true });
    } catch (err) {
      if (err.message === 'Timeout') {
        setError('Connection timed out. Please try again.');
      } else {
        switch (err.code) {
          case 'auth/email-already-in-use':
            setError('This email is already registered. Try logging in.');
            break;
          case 'auth/invalid-email':
            setError('Please enter a valid email address or phone number.');
            break;
          case 'auth/weak-password':
            setError('Password should be at least 6 characters.');
            break;
          case 'auth/invalid-credential':
            setError('Invalid email or password. Please try again.');
            break;
          default:
            setError(err.message);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div ref={stageRef} className="as-auth-stage">
        {/* Non-blocking Skip / Replay Controls */}
        {!prefersReduced && (
          <div className="as-controls-bar">
            {!animDone ? (
              <button type="button" className="as-chip-btn" onClick={handleSkip}>
                Skip intro →
              </button>
            ) : (
              <button type="button" className="as-chip-btn" onClick={handleReplay}>
                ↻ Replay story
              </button>
            )}
          </div>
        )}

        {/* Celebration hearts & sparkles burst */}
        <AnimatePresence>
          {celebrating && (
            <div className="as-celebration-burst" aria-hidden="true">
              {BURST_PARTICLES.map((p) => (
                <Motion.span
                  key={p.id}
                  className="as-burst-piece"
                  initial={{ x: 0, y: 0, scale: 0.2, opacity: 1, rotate: 0 }}
                  animate={{ x: p.dx, y: p.dy, scale: 1.35, opacity: 0, rotate: p.rot }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.35, ease: 'easeOut' }}
                >
                  {p.icon}
                </Motion.span>
              ))}
            </div>
          )}
        </AnimatePresence>

        {/* Main Theatrical Stage */}
        <div className="as-theater">
          {/* Left Troupe: Burger & Milkshake */}
          <div className="as-troupe-left">
            <div ref={burgerRef} className="as-actor as-actor-burger">
              <BurgerMascot expression={troupeExpr} />
            </div>
            <div ref={milkshakeRef} className="as-actor as-actor-milkshake">
              <MilkshakeMascot expression={troupeExpr} />
            </div>
          </div>

          {/* Center Rig: Login Card + Docked Cupcake Puller */}
          <div ref={cardRigRef} className="as-card-rig">
            <AnimatePresence>
              {showDust && (
                <Motion.div
                  className="as-dust-puff"
                  aria-hidden="true"
                  initial={{ opacity: 0, scale: 0.5, x: 0 }}
                  animate={{ opacity: [0.85, 0], scale: [0.6, 1.35], x: -24 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45, repeat: Infinity, repeatDelay: 0.2 }}
                >
                  💨
                </Motion.div>
              )}
            </AnimatePresence>

            <div ref={cupcakeDockRef} className="as-cupcake-dock" aria-hidden="true">
              <AnimatePresence>
                {cupcakeLine && (
                  <Motion.div
                    key={cupcakeLine}
                    className="as-cupcake-speech"
                    initial={{ opacity: 0, y: 8, scale: 0.7 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                  >
                    {cupcakeLine}
                  </Motion.div>
                )}
              </AnimatePresence>
              <CupcakeMascot expression={cupcakeExpr} />
            </div>

            <div className="as-login-card">
              <FoodFuelLogo />

              {awaitingVerification ? (
                <div className="as-verify-panel">
                  <div className="as-card-head">
                    <h1>Verify your email</h1>
                    <p>
                      We sent a verification link to <strong>{currentUser?.email}</strong>. Open the email (check Spam/Junk too), click the link, then continue below.
                    </p>
                  </div>

                  {error && (
                    <div className="as-alert is-error" role="alert">
                      {error}
                    </div>
                  )}
                  {message && (
                    <div className="as-alert is-success" role="status">
                      {message}
                    </div>
                  )}

                  <Motion.button
                    type="button"
                    className="as-submit-btn"
                    disabled={loading}
                    whileHover={{ scale: loading ? 1 : 1.015 }}
                    whileTap={{ scale: loading ? 1 : 0.985 }}
                    onClick={async () => {
                      setError('');
                      setMessage('');
                      setLoading(true);
                      try {
                        const verified = await refreshEmailVerification();
                        if (verified) {
                          navigate(getSafeRedirect(location.state?.from, '/Home'), { replace: true });
                        } else {
                          setError('Not verified yet. Please click the link in your email first.');
                        }
                      } catch (err) {
                        setError('Could not check verification status: ' + err.message);
                      } finally {
                        setLoading(false);
                      }
                    }}
                  >
                    {loading ? 'Checking...' : "I've verified — Continue"}
                  </Motion.button>

                  <div className="as-verify-actions">
                    <button
                      type="button"
                      className="as-forgot-link"
                      disabled={loading || resendCooldown > 0}
                      onClick={async () => {
                        if (!auth.currentUser) return;
                        setError('');
                        setMessage('');
                        setLoading(true);
                        try {
                          await sendEmailVerification(auth.currentUser);
                          setResendCooldown(30);
                          setMessage('New verification email sent! Check your inbox and Spam/Junk folder.');
                        } catch (err) {
                          setError(
                            err.code === 'auth/too-many-requests'
                              ? 'Too many emails sent. Please wait a minute and try again.'
                              : 'Could not resend email: ' + err.message
                          );
                        } finally {
                          setLoading(false);
                        }
                      }}
                    >
                      {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend verification email'}
                    </button>
                    <button
                      type="button"
                      className="as-forgot-link"
                      onClick={async () => {
                        setError('');
                        setMessage('');
                        try {
                          if (auth.currentUser && !auth.currentUser.emailVerified) {
                            await deleteUser(auth.currentUser);
                          }
                        } catch (err) {
                          console.warn('Could not delete pending unverified user:', err);
                        }
                        await logout();
                      }}
                    >
                      Cancel &amp; use different email
                    </button>
                  </div>
                </div>
              ) : (
                <>
              <div className="as-card-head">
                <h1>{isLogin ? 'Welcome Back!' : 'Join the Sweet Side!'}</h1>
                <p>
                  {isLogin
                    ? 'Login to satisfy your cravings ❤️'
                    : 'Create an account for scoops & treats ❤️'}
                </p>
              </div>

              {error && (
                <div className="as-alert is-error" role="alert">
                  {error}
                </div>
              )}
              {message && (
                <div className="as-alert is-success" role="status">
                  {message}
                </div>
              )}

              <form className="as-form" onSubmit={handleSubmit} noValidate>
                {!isLogin && (
                  <div className="as-field">
                    <label htmlFor="as-name">Full Name</label>
                    <input
                      id="as-name"
                      name="fullName"
                      type="text"
                      placeholder="Your sweet name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required={!isLogin}
                    />
                  </div>
                )}

                <div className="as-field">
                  <label htmlFor="as-identifier">Email or Phone Number</label>
                  <input
                    id="as-identifier"
                    name="identifier"
                    type="text"
                    autoComplete="username"
                    placeholder="you@example.com or +91 98765 43210"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    required
                  />
                </div>

                <div className="as-field">
                  <label htmlFor="as-password">Password</label>
                  <div className="as-password-wrap">
                    <input
                      id="as-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={isLogin ? 'current-password' : 'new-password'}
                      placeholder="At least 6 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      minLength={6}
                    />
                    <button
                      type="button"
                      className="as-eye-btn"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
                    </button>
                  </div>
                </div>

                {isLogin && (
                  <div className="as-options-row">
                    <label className="as-remember" htmlFor="as-remember-check">
                      <input
                        id="as-remember-check"
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                      />
                      <span>Remember me</span>
                    </label>

                    <button
                      type="button"
                      className="as-forgot-link"
                      onClick={handleForgotPassword}
                    >
                      Forgot password?
                    </button>
                  </div>
                )}

                <Motion.button
                  type="submit"
                  className="as-submit-btn"
                  disabled={loading}
                  whileHover={{ scale: loading ? 1 : 1.015 }}
                  whileTap={{ scale: loading ? 1 : 0.985 }}
                >
                  {loading ? 'Please wait...' : isLogin ? 'Login' : 'Sign Up'}
                </Motion.button>
              </form>

              <div className="as-divider">or continue with</div>

              <Motion.button
                type="button"
                className="as-google-btn"
                onClick={handleGoogleLogin}
                disabled={loading}
                whileHover={{ scale: loading ? 1 : 1.012 }}
                whileTap={{ scale: loading ? 1 : 0.985 }}
              >
                <GoogleGlyph />
                <span>Continue with Google</span>
              </Motion.button>

              <div className="as-switch-row">
                {isLogin ? "Don't have an account?" : 'Already have an account?'}
                <button
                  type="button"
                  onClick={() => {
                    setIsLogin((prev) => !prev);
                    setError('');
                    setMessage('');
                  }}
                >
                  {isLogin ? 'Sign Up' : 'Login'}
                </button>
              </div>
                </>
              )}
            </div>
          </div>

          {/* Right Troupe: Cake */}
          <div className="as-troupe-right">
            <div ref={cakeRef} className="as-actor as-actor-cake">
              <CakeMascot expression={troupeExpr} />
            </div>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}

export default Auth;
