import { useEffect } from 'react';
import { container } from '../../../../di/container';
import { useSessionStore } from '../store/sessionStore';

const RESTORE_TIMEOUT_MS = 8000;

export function useRestoreSession() {
  const setUser = useSessionStore((state) => state.setUser);
  const setHydrationComplete = useSessionStore((state) => state.setHydrationComplete);

  useEffect(() => {
    let pending = true;
    const finish = () => {
      pending = false;
      setHydrationComplete(true);
    };
    const deadline = setTimeout(finish, RESTORE_TIMEOUT_MS);

    container.auth.getCurrentUser.execute()
      .then((user) => { if (pending) setUser(user); })
      .catch(() => { if (pending) setUser(null); })
      .finally(() => {
        clearTimeout(deadline);
        if (pending) finish();
      });

    return () => {
      pending = false;
      clearTimeout(deadline);
    };
  }, [setHydrationComplete, setUser]);
}
