export const isValidEmail = (value) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || '').trim());

export const isValidPhone = (value) => {
  const raw = String(value || '').trim();
  if (!/^[+\d\s()-]+$/.test(raw)) return false;
  const digits = raw.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
};

export const isValidPinCode = (value) =>
  /^\d{5,6}$/.test(String(value || '').trim());

export const isValidImageUrl = (value) => {
  const raw = String(value || '').trim();
  if (raw.startsWith('data:image/')) return true;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

/* Only allow safe relative in-app paths after authentication */
export const getSafeRedirect = (from, fallback = '/Home') => {
  if (typeof from !== 'string') return fallback;
  const trimmed = from.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return fallback;
  if (trimmed.toLowerCase().startsWith('/auth')) return fallback;
  return trimmed;
};

/* Require email verification for email/password Firebase accounts (not Google/admin/phone) */
export const needsEmailVerification = (user, emailVerifiedOverride) => {
  if (!user) return false;
  if (user.email === 'v.bhavyasri2001@gmail.com') return false;
  const uid = String(user.uid || '');
  if (uid.startsWith('mock-') || uid.startsWith('phone-')) return false;
  const usesPassword =
    Array.isArray(user.providerData) &&
    user.providerData.some((p) => p.providerId === 'password');
  if (!usesPassword) return false;
  const verified =
    typeof emailVerifiedOverride === 'boolean' ? emailVerifiedOverride : user.emailVerified;
  return verified === false;
};
