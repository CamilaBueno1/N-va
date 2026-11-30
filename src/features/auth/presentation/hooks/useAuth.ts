import { useCallback, useEffect, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';
import { container } from '../../../../di/container';
import {
  getRoleDisplayLabel,
  parseRoleParam,
  redirectToRealProfileHome,
} from '../../../../core/router';
import { motionTokens } from '../../../../core/theme';
import { useSessionStore } from '../store/sessionStore';

export function useAuth(register: boolean, selectedRoleParam?: string) {
  const role = parseRoleParam(selectedRoleParam);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success'>('idle');
  const [error, setError] = useState('');
  const [roleMismatchNotice, setRoleMismatchNotice] = useState('');
  const setUser = useSessionStore((state) => state.setUser);
  const actualRole = useSessionStore((state) => state.user?.role);
  const reducedMotion = useReducedMotion();

  const clearFeedback = useCallback(() => {
    if (error) setError('');
  }, [error]);

  async function submit() {
    if (status !== 'idle') return;
    setError('');
    setRoleMismatchNotice('');

    if (register && name.trim().length < 2) {
      setError('Escribe tu nombre para continuar.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Ingresa un correo electrónico válido.');
      return;
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setStatus('loading');
    try {
      const user = register
        ? await container.auth.register.execute(name.trim(), email.trim(), password, role)
        : await container.auth.login.execute(email.trim(), password);
      setUser(user);
      if (!register && selectedRoleParam && user.role !== role) {
        setRoleMismatchNotice(
          `Esta cuenta está registrada como ${getRoleDisplayLabel(user.role)}.`,
        );
      }
      setStatus('success');
    } catch (cause) {
      setStatus('idle');
      setError(cause instanceof Error ? cause.message : 'No pudimos completar tu solicitud.');
    }
  }

  const goHome = useCallback(() => {
    const user = useSessionStore.getState().user;
    if (user) {
      redirectToRealProfileHome(user);
    }
  }, []);

  useEffect(() => {
    if (status !== 'success') return;
    const delay = roleMismatchNotice ? motionTokens.noticeMs : reducedMotion ? 120 : 1400;
    const timer = setTimeout(goHome, delay);
    return () => clearTimeout(timer);
  }, [goHome, reducedMotion, roleMismatchNotice, status]);

  return {
    role,
    name,
    setName,
    email,
    setEmail,
    password,
    setPassword,
    status,
    error,
    setError,
    clearFeedback,
    roleMismatchNotice,
    submit,
    goHome,
    actualRole,
  };
}
