import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { queloNotify } from '../services/queloNotify';

const PwaContext = createContext(null);

export const PwaProvider = ({ children }) => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true
      : false
  );
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [installDismissed, setInstallDismissed] = useState(() => {
    try {
      return localStorage.getItem('quelo_install_dismissed') === '1';
    } catch {
      return false;
    }
  });
  const [notifPermission, setNotifPermission] = useState(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'
  );

  // Register Service Worker safely in browser
  useEffect(() => {
    if ('serviceWorker' in navigator && import.meta.env.PROD) {
      navigator.serviceWorker.register('/sw.js').catch((err) => {
        console.warn('Service worker registration skipped:', err);
      });
    }
  }, []);

  // Online / Offline connectivity listeners
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      queloNotify.success({
        title: 'Back online',
        description: 'Live queues and Lost & Found updates are connected.',
      });
    };
    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Capture install prompt without interrupting the user
  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      queloNotify.success({
        title: 'Quelo installed',
        description: 'You can now launch Quelo directly from your home screen.',
      });
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (!deferredPrompt) return false;
    deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    return choice?.outcome === 'accepted';
  }, [deferredPrompt]);

  const dismissInstallBanner = useCallback(() => {
    setInstallDismissed(true);
    try {
      localStorage.setItem('quelo_install_dismissed', '1');
    } catch {
      // ignore storage errors
    }
  }, []);

  // Contextual notification permission request (called only on explicit user toggle)
  const requestNotificationPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    const perm = await Notification.requestPermission();
    setNotifPermission(perm);
    return perm;
  }, []);

  return (
    <PwaContext.Provider
      value={{
        canInstall: Boolean(deferredPrompt) && !isInstalled,
        isInstalled,
        isOnline,
        installDismissed,
        notifPermission,
        promptInstall,
        dismissInstallBanner,
        requestNotificationPermission,
      }}
    >
      {children}
    </PwaContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const usePwa = () => useContext(PwaContext);
