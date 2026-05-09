import { useState, useEffect, useCallback } from 'react';

export type PermissionStatus = 'unknown' | 'granted' | 'denied';

const PERMISSION_KEY = 'usagePermission';

export function usePermission() {
  const [permissionStatus, setPermissionStatus] = useState<PermissionStatus>('unknown');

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
    localStorage.setItem(PERMISSION_KEY, 'granted');
    setPermissionStatus('granted');
  }, []);

  const denyPermission = useCallback(() => {
    localStorage.setItem(PERMISSION_KEY, 'denied');
    setPermissionStatus('denied');
  }, []);

  const resetPermission = useCallback(() => {
    localStorage.removeItem(PERMISSION_KEY);
    setPermissionStatus('unknown');
  }, []);

  return { permissionStatus, grantPermission, denyPermission, resetPermission };
}
