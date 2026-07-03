import { useEffect, useState, useRef } from 'react';
import { Lock, X, LockOpen } from 'lucide-react';

const PASSKEY_FORMAT = 'YYYYMMDD'; // e.g., 20260702 for July 2, 2026
const LOCK_STATE_KEY = 'passkey_lock_state'; // localStorage key

export function PasskeyLockModal() {
  const [isVisible, setIsVisible] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [error, setError] = useState('');
  const [isLocked, setIsLocked] = useState(true);
  const [showLockIcon, setShowLockIcon] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Get today's date in YYYYMMDD format
  const getTodaysPasskey = (): string => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}${month}${day}`;
  };

  const correctPasskey = getTodaysPasskey();

  // Initialize lock state from localStorage
  useEffect(() => {
    const savedLockState = localStorage.getItem(LOCK_STATE_KEY);
    if (savedLockState === 'unlocked') {
      setIsLocked(false);
      setShowLockIcon(true);
    } else {
      setIsLocked(true);
      setIsVisible(true); // Show modal on initial load
      setShowLockIcon(false);
    }
  }, []);

  // Detect any click or tap on the page (only when locked)
  useEffect(() => {
    if (!isLocked) return; // Don't listen to clicks when unlocked

    const handleInteraction = (e: MouseEvent | TouchEvent) => {
      // Ignore clicks on the modal itself
      const modal = document.getElementById('passkey-modal');
      if (modal?.contains(e.target as Node)) {
        return;
      }

      // Ignore clicks on lock icon in header
      const lockIcon = document.getElementById('passkey-lock-icon');
      if (lockIcon?.contains(e.target as Node)) {
        return;
      }

      // Show modal on any interaction
      setIsVisible(true);
      setError('');

      // Focus input for better UX
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    };

    document.addEventListener('click', handleInteraction);
    document.addEventListener('touchstart', handleInteraction);

    return () => {
      document.removeEventListener('click', handleInteraction);
      document.removeEventListener('touchstart', handleInteraction);
    };
  }, [isLocked]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();

    if (inputValue === correctPasskey) {
      setIsLocked(false);
      setShowLockIcon(true);
      setIsVisible(false);
      setInputValue('');
      setError('');
      localStorage.setItem(LOCK_STATE_KEY, 'unlocked');
    } else {
      setError('Invalid passkey. Try again.');
      setInputValue('');
    }
  };

  const handleClose = () => {
    // Don't close if still locked
    if (isLocked) return;
    setIsVisible(false);
  };

  // Handle lock icon click in header
  const handleLockIconClick = () => {
    setIsVisible(true);
    setError('');
    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
  };

  // Handle re-locking
  const handleReLock = () => {
    setIsLocked(true);
    setShowLockIcon(false);
    setIsVisible(false);
    setInputValue('');
    setError('');
    localStorage.removeItem(LOCK_STATE_KEY);
  };

  return (
    <>
      {/* Lock Icon in Header */}
      {showLockIcon && !isLocked && (
        <div
          id="passkey-lock-icon"
          className="fixed top-6 right-24 z-[9998] flex items-center gap-2 bg-red-50 border border-red-200 rounded-full px-4 py-2 shadow-lg hover:shadow-xl transition-shadow cursor-pointer hover:bg-red-100"
          onClick={handleLockIconClick}
          role="button"
          tabIndex={0}
          aria-label="Lock the site"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              handleLockIconClick();
            }
          }}
        >
          <Lock className="w-4 h-4 text-red-600" />
          <span className="text-xs font-semibold text-red-700">Lock</span>
        </div>
      )}

      {/* Modal */}
      {!isVisible ? null : (
        <div
          id="passkey-modal"
          className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/50 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="passkey-title"
        >
        <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 shadow-2xl">
          {/* Header */}
          <div className="mb-6">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
              {isLocked ? (
                <Lock className="h-8 w-8 text-blue-600" />
              ) : (
                <LockOpen className="h-8 w-8 text-green-600" />
              )}
            </div>
            <h2 id="passkey-title" className="text-center text-2xl font-bold text-gray-900">
              {isLocked ? 'Security Lock' : 'Re-lock Site'}
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              {isLocked
                ? 'This is a test environment. Please enter the passkey to continue.'
                : 'Click "Re-lock" to lock the site again with passkey.'}
            </p>
          </div>

          {/* Form */}
          {isLocked ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="passkey-input" className="block text-sm font-medium text-gray-700">
                  Passkey (Date Format: YYYYMMDD)
                </label>
                <input
                  id="passkey-input"
                  ref={inputRef}
                  type="text"
                  inputMode="numeric"
                  placeholder="e.g., 20260702"
                  value={inputValue}
                  onChange={(e) => {
                    setInputValue(e.target.value);
                    setError('');
                  }}
                  maxLength={8}
                  className="mt-2 w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-3 text-center text-lg tracking-widest font-mono text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <p className="mt-2 text-xs text-gray-500 text-center">
                  Format: Year(YYYY) + Month(MM) + Day(DD)
                </p>
              </div>

              {/* Error Message */}
              {error && (
                <div className="rounded-lg bg-red-50 border border-red-200 p-3">
                  <p className="text-sm font-medium text-red-700">{error}</p>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={inputValue.length !== 8}
                className="w-full rounded-lg bg-blue-600 py-3 text-sm font-semibold text-white transition-all hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Unlock
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <p className="text-center text-sm text-gray-600 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                The site is currently unlocked. Click below to re-lock it with passkey.
              </p>
              <button
                onClick={handleReLock}
                className="w-full rounded-lg bg-red-600 py-3 text-sm font-semibold text-white transition-all hover:bg-red-700"
              >
                Re-lock Site
              </button>
            </div>
          )}

          {/* Helper Text */}
          {isLocked && (
            <div className="mt-6 rounded-lg bg-blue-50 border border-blue-200 p-4">
              <p className="text-xs text-blue-900">
                <strong>Hint:</strong> The passkey is today's date in YYYYMMDD format (e.g., 20260702 for July 2, 2026).
              </p>
            </div>
          )}

          {/* Close Button */}
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Keyboard focus trap */}
        <style>{`
          #passkey-modal {
            animation: slideUp 0.3s ease-out;
          }

          @keyframes slideUp {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        `}</style>
      </div>
      )}
    </>
  );
}
