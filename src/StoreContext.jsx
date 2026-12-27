import React, { useState, useEffect, useRef, useCallback } from 'react';
import { auth, db } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, setDoc, deleteDoc, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { StoreContext } from './storeContext';
import { needsEmailVerification } from './utils/validation';

const ADMIN_EMAILS = ['v.bhavyasri2001@gmail.com'];

export const StoreProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem('cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });

  const [wishlist, setWishlist] = useState(() => {
    const savedWishlist = localStorage.getItem('wishlist');
    return savedWishlist ? JSON.parse(savedWishlist) : [];
  });

  const [currentUser, setCurrentUser] = useState(null);
  const [emailVerified, setEmailVerified] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isCornerOpen, setIsCornerOpen] = useState(false);
  const [selectedDish, setSelectedDish] = useState(null);
  const [flyItems, setFlyItems] = useState([]);
  const [bagBumpKey, setBagBumpKey] = useState(0);
  const toastTimerRef = useRef(null);
  const hydratedWishlistUidRef = useRef(null);
  const wishlistRefLatest = useRef(wishlist);

  useEffect(() => {
    wishlistRefLatest.current = wishlist;
  }, [wishlist]);

  const triggerFly = useCallback((item, sourceEl) => {
    if (!sourceEl || typeof sourceEl.getBoundingClientRect !== 'function') return;
    const rect = sourceEl.getBoundingClientRect();
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setFlyItems((prev) => [
      ...prev,
      {
        id,
        name: item.name,
        img: item.img,
        price: item.price,
        startRect: {
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
        },
      },
    ]);
  }, []);

  const removeFlyItem = useCallback((id) => {
    setFlyItems((prev) => prev.filter((entry) => entry.id !== id));
  }, []);

  const triggerBagBump = useCallback(() => {
    setBagBumpKey((k) => k + 1);
  }, []);

  const showToast = useCallback((message, type = 'cart', action = null) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), message, type, action });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast(null);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Firebase Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        // Clear any stale local mock session once real Firebase Auth is active
        localStorage.removeItem('mockAdminSession');
        localStorage.removeItem('mockUserSession');
        setCurrentUser(user);
        setEmailVerified(Boolean(user.emailVerified));
        setIsAdmin(ADMIN_EMAILS.includes(user.email));
      } else {
        const mockAdmin = localStorage.getItem('mockAdminSession');
        const mockUser = localStorage.getItem('mockUserSession');
        if (mockAdmin) {
          const parsed = JSON.parse(mockAdmin);
          setCurrentUser(parsed);
          setEmailVerified(true);
          setIsAdmin(true);
        } else if (mockUser) {
          const parsed = JSON.parse(mockUser);
          setCurrentUser(parsed);
          setEmailVerified(true);
          setIsAdmin(ADMIN_EMAILS.includes(parsed.email));
        } else {
          setCurrentUser(null);
          setEmailVerified(false);
          setIsAdmin(false);
          hydratedWishlistUidRef.current = null;
        }
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Sync User profile & Active Users presence in Firestore (ONLY after email is verified!)
  useEffect(() => {
    if (!currentUser?.uid || needsEmailVerification(currentUser, emailVerified)) return undefined;

    const uid = currentUser.uid;
    const isAdminAccount = ADMIN_EMAILS.includes(currentUser.email);
    const displayName =
      currentUser.fullName ||
      currentUser.displayName ||
      (currentUser.email ? currentUser.email.split('@')[0] : 'FoodFuel User');

    const userDocRef = doc(db, 'users', uid);
    const activeDocRef = doc(db, 'activeUsers', uid);

    const markActive = () => {
      setDoc(
        userDocRef,
        {
          uid,
          email: currentUser.email || '',
          fullName: displayName,
          role: isAdminAccount ? 'admin' : 'user',
          emailVerified: true,
          isOnline: true,
          lastActiveAt: serverTimestamp(),
        },
        { merge: true }
      ).catch((err) => console.warn('Could not sync user profile to Firestore:', err));

      setDoc(
        activeDocRef,
        {
          uid,
          email: currentUser.email || '',
          fullName: displayName,
          role: isAdminAccount ? 'admin' : 'user',
          isOnline: true,
          lastActiveAt: serverTimestamp(),
        },
        { merge: true }
      ).catch((err) => console.warn('Could not sync active user to Firestore:', err));
    };

    markActive();
    const intervalId = setInterval(markActive, 120000);

    const handlePageHide = () => {
      setDoc(userDocRef, { isOnline: false, lastSeenAt: serverTimestamp() }, { merge: true }).catch(
        () => {}
      );
      deleteDoc(activeDocRef).catch(() => {});
    };

    window.addEventListener('pagehide', handlePageHide);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, [currentUser, emailVerified]);

  // Sync Wishlist with Firestore without overwriting existing cloud items on initial mount
  useEffect(() => {
    if (!currentUser?.uid || needsEmailVerification(currentUser, emailVerified)) return undefined;

    const uid = currentUser.uid;
    hydratedWishlistUidRef.current = null;
    const wishlistDocRef = doc(db, 'wishlists', uid);

    const unsubscribe = onSnapshot(
      wishlistDocRef,
      (docSnap) => {
        hydratedWishlistUidRef.current = uid;
        if (docSnap.exists()) {
          const cloudItems = docSnap.data().items || [];
          setWishlist(cloudItems);
          localStorage.setItem('wishlist', JSON.stringify(cloudItems));
        } else if (wishlistRefLatest.current.length > 0) {
          // First sign-in with guest wishlist items: persist them into Firestore
          setDoc(
            wishlistDocRef,
            {
              uid,
              email: currentUser.email || '',
              items: wishlistRefLatest.current,
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          ).catch((err) => console.warn('Could not migrate wishlist to Firestore:', err));
        }
      },
      (err) => {
        console.warn('Wishlist snapshot error:', err);
      }
    );

    return () => unsubscribe();
  }, [currentUser, emailVerified]);

  // Save Cart to LocalStorage only for signed-in users
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('cart', JSON.stringify(cart));
    }
  }, [cart, currentUser]);

  // Persist Wishlist locally for guests
  useEffect(() => {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  const refreshEmailVerification = useCallback(async () => {
    if (!auth.currentUser) return false;
    await auth.currentUser.reload();
    const verified = Boolean(auth.currentUser.emailVerified);
    setEmailVerified(verified);
    if (verified) {
      const u = auth.currentUser;
      const profile = {
        uid: u.uid,
        email: u.email || '',
        fullName: u.displayName || (u.email ? u.email.split('@')[0] : 'FoodFuel User'),
        role: ADMIN_EMAILS.includes(u.email) ? 'admin' : 'user',
        provider: 'password',
        emailVerified: true,
        isOnline: true,
        joinDate: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
        lastActiveAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'users', u.uid), profile, { merge: true }).catch(() => {});
      await setDoc(doc(db, 'activeUsers', u.uid), profile, { merge: true }).catch(() => {});
    }
    return verified;
  }, []);

  const addToCart = (item, qty = 1) => {
    if (!currentUser) {
      showToast('Please sign in to add food to your bag.', 'auth');
      return false;
    }
    if (needsEmailVerification(currentUser, emailVerified)) {
      showToast('Please verify your email first before adding items.', 'auth');
      return false;
    }
    const safeQty = Math.max(1, Number(qty) || 1);
    setCart((prevCart) => {
      const existingItem = prevCart.find((cartItem) => cartItem.id === item.id);
      if (existingItem) {
        return prevCart.map((cartItem) =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + safeQty }
            : cartItem
        );
      }
      return [...prevCart, { ...item, quantity: safeQty }];
    });
    showToast(`${item.name} packed and in your bag`, 'cart');
    return true;
  };

  const removeFromCart = (id) => {
    if (!currentUser) return;
    setCart((prevCart) => prevCart.filter((item) => item.id !== id));
  };

  const updateQuantity = (id, newQuantity) => {
    if (!currentUser) return;
    if (newQuantity <= 0) {
      removeFromCart(id);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.id === id ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const toggleWishlist = (item) => {
    const isCurrentlyWishlisted = wishlist.some((w) => w.id === item.id);
    const nextWishlist = isCurrentlyWishlisted
      ? wishlist.filter((w) => w.id !== item.id)
      : [...wishlist, item];

    setWishlist(nextWishlist);

    if (currentUser?.uid) {
      setDoc(
        doc(db, 'wishlists', currentUser.uid),
        {
          uid: currentUser.uid,
          email: currentUser.email || '',
          items: nextWishlist,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      ).catch((err) => console.warn('Could not save wishlist to Firestore:', err));
    }

    showToast(
      isCurrentlyWishlisted ? `Removed ${item.name} from saved` : `${item.name} saved to favourites`,
      'wishlist'
    );
  };

  const setLocalSession = (type, sessionData) => {
    if (type === 'admin') {
      localStorage.setItem('mockAdminSession', JSON.stringify(sessionData));
      setCurrentUser(sessionData);
      setEmailVerified(true);
      setIsAdmin(true);
    } else {
      localStorage.setItem('mockUserSession', JSON.stringify(sessionData));
      setCurrentUser(sessionData);
      setEmailVerified(true);
      setIsAdmin(ADMIN_EMAILS.includes(sessionData.email));
    }
  };

  const logout = async () => {
    if (currentUser?.uid) {
      const uid = currentUser.uid;
      setDoc(
        doc(db, 'users', uid),
        { isOnline: false, lastSeenAt: serverTimestamp() },
        { merge: true }
      ).catch(() => {});
      deleteDoc(doc(db, 'activeUsers', uid)).catch(() => {});
    }
    signOut(auth).catch((err) => console.warn('Firebase signOut background error:', err));
    localStorage.removeItem('mockAdminSession');
    localStorage.removeItem('mockUserSession');
    localStorage.removeItem('cart');
    hydratedWishlistUidRef.current = null;
    setCart([]);
    setCurrentUser(null);
    setEmailVerified(false);
    setIsAdmin(false);
    setWishlist([]);
    setIsBagOpen(false);
    setIsCornerOpen(false);
  };

  const visibleCart = currentUser ? cart : [];

  return (
    <StoreContext.Provider
      value={{
        cart: visibleCart,
        wishlist,
        currentUser,
        emailVerified,
        refreshEmailVerification,
        isAdmin,
        authLoading,
        toast,
        showToast,
        dismissToast,
        isBagOpen: currentUser ? isBagOpen : false,
        openBag: () => {
          if (!currentUser) {
            showToast('Please sign in to access your bag.', 'auth');
            return false;
          }
          if (needsEmailVerification(currentUser, emailVerified)) {
            showToast('Please verify your email first to open your bag.', 'auth');
            return false;
          }
          setIsCornerOpen(false);
          setIsBagOpen(true);
          return true;
        },
        closeBag: () => setIsBagOpen(false),
        isCornerOpen,
        openCorner: () => {
          setIsBagOpen(false);
          setIsCornerOpen(true);
        },
        closeCorner: () => setIsCornerOpen(false),
        selectedDish,
        openDishModal: (dish) => setSelectedDish(dish),
        closeDishModal: () => setSelectedDish(null),
        flyItems,
        triggerFly,
        removeFlyItem,
        bagBumpKey,
        triggerBagBump,
        addToCart,
        removeFromCart,
        updateQuantity,
        toggleWishlist,
        setLocalSession,
        logout,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};
