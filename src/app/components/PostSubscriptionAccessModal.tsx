import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, LogIn } from 'lucide-react';
import { useAuthStore } from '@/shared/model/authStore';

const STORAGE_KEY = 'post_subscription_access_notice';

export function markPostSubscriptionAccessNotice() {
  sessionStorage.setItem(STORAGE_KEY, 'true');
}

export function PostSubscriptionAccessModal() {
  const location = useLocation();
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const [isNavigating, setIsNavigating] = useState(false);

  const shouldShow =
    isAuthenticated &&
    sessionStorage.getItem(STORAGE_KEY) === 'true' &&
    !location.pathname.startsWith('/subscription/payment') &&
    !location.pathname.startsWith('/login') &&
    location.pathname !== '/';

  useEffect(() => {
    if (!shouldShow) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [shouldShow]);

  const handleMoveToLogin = async () => {
    if (isNavigating) return;

    setIsNavigating(true);
    sessionStorage.removeItem(STORAGE_KEY);

    try {
      await logout();
    } finally {
      navigate('/login', { replace: true });
    }
  };

  if (!shouldShow) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/70 px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-subscription-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white p-6 text-center shadow-2xl">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-7 w-7" />
        </div>

        <h2 id="post-subscription-title" className="text-xl font-semibold text-slate-950">
          Test Environment
        </h2>

        <p className="mt-3 text-sm leading-6 text-slate-600">
          Your subscription has been activated. Please sign in again to access the protected content with your new subscription permissions.
        </p>

        <button
          type="button"
          onClick={handleMoveToLogin}
          disabled={isNavigating}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isNavigating ? (
            'Redirecting...'
          ) : (
            <>
              <LogIn className="h-4 w-4" />
              Move to Login Page
            </>
          )}
        </button>
      </div>
    </div>
  );
}
