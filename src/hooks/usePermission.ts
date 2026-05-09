import { useState, useEffect, useCallback } from 'react';

export type PermissionStatus = 'unknown' | 'granted' | 'denied';

const PERMISSION_KEY = 'usagePermission';

export function usePermission() {
  const [permissionStatus, setPermissionStatus] = useState<PermissionStatus>('unknown');
  const [permissionError, setPermissionError] = useState<string | null>(null);

  // Read permission from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(PERMISSION_KEY);
    if (stored === 'granted') {
      setPermissionStatus('granted');
    } else if (stored === 'denied') {
      setPermissionStatus('denied');
    } else {
      setPermissionStatus('unknown');
    }
  }, []);

  // Re-check permission on window focus (simulates Android revocation detection)
  useEffect(() => {
    const handleFocus = () => {
      const stored = localStorage.getItem(PERMISSION_KEY);
      if (stored === 'granted') setPermissionStatus('granted');
      else if (stored === 'denied') setPermissionStatus('denied');
      else setPermissionStatus('unknown');
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  const grantPermission = useCallback(() => {
    // Check if we're in development mode
    if (import.meta.env.DEV) {
      setPermissionError('Cannot grant usage data permission in development mode. This feature requires a production build with proper system permissions.');
      return;
    }

    // Clear any previous errors
    setPermissionError(null);
    localStorage.setItem(PERMISSION_KEY, 'granted');
    setPermissionStatus('granted');
  }, []);

  const denyPermission = useCallback(() => {
    setPermissionError(null);
    localStorage.setItem(PERMISSION_KEY, 'denied');
    setPermissionStatus('denied');
  }, []);

  const skipPermission = useCallback(() => {
    // Skip permission check (for development/demo purposes)
    setPermissionError(null);
    localStorage.setItem(PERMISSION_KEY, 'granted');
    setPermissionStatus('granted');
  }, []);

  const resetPermission = useCallback(() => {
    setPermissionError(null);
    localStorage.removeItem(PERMISSION_KEY);
    setPermissionStatus('unknown');
  }, []);

  return { permissionStatus, permissionError, grantPermission, denyPermission, skipPermission, resetPermission };
}
