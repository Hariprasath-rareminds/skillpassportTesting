import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, LogOut } from 'lucide-react';
import { useAuthStore } from '@/shared/model/authStore';

const STORAGE_KEY = 'test_environment_banner_dismiss';

export function TestEnvironmentBanner() {
  const location = useLocation();
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    const dismissed = sessionStorage.getItem(STORAGE_KEY) === 'true';
    setIsDismissed(dismissed);
  }, []);

  // Show banner on dashboard pages for all user types
  const isDashboardPage =
    location.pathname.includes('/dashboard') ||
    location.pathname === '/learner' ||
    location.pathname === '/educator' ||
    location.pathname === '/recruitment' ||
    location.pathname === '/school-admin' ||
    location.pathname === '/college-admin' ||
    location.pathname === '/university-admin';

  const shouldShow = isDashboardPage && !isDismissed;

  const handleBackToLogin = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      await logout();
    } finally {
      sessionStorage.setItem(STORAGE_KEY, 'true');
      navigate('/login', { replace: true });
    }
  };

  const handleDismiss = () => {
    setIsDismissed(true);
    sessionStorage.setItem(STORAGE_KEY, 'true');
  };

  if (!shouldShow) return null;

  return (
    <div className="w-full bg-amber-50 border-b border-amber-200 px-4 py-4 shadow-sm">
      <div className="max-w-7xl mx-auto flex items-start gap-4 justify-between">
        <div className="flex items-start gap-3 flex-1">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="font-semibold text-amber-900 text-sm">
              Test Environment
            </h3>
            <p className="text-amber-700 text-sm mt-1">
              You are currently in a test environment. To access the full experience, please sign in again to your account.
            </p>
          </div>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <button
            onClick={handleBackToLogin}
            disabled={isLoggingOut}
            className="inline-flex items-center gap-2 px-4 py-2 bg-amber-600 text-white text-sm font-medium rounded-lg hover:bg-amber-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isLoggingOut ? (
              'Signing out...'
            ) : (
              <>
                <LogOut className="w-4 h-4" />
                Back to Login
              </>
            )}
          </button>
          <button
            onClick={handleDismiss}
            className="px-4 py-2 bg-amber-100 text-amber-900 text-sm font-medium rounded-lg hover:bg-amber-200 transition-colors"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}
