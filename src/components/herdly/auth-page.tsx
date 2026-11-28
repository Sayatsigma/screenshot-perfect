import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { Brand } from './brand';

export const LOCAL_STAFF_STORAGE_KEY = 'herdly_local_staff_v1';

export type LocalStaffItem = {
  id: string;
  full_name: string;
  email?: string;
  role: string;
  created_at: string;
};

const DEMO_MANAGER_EMAIL = 'a13samsa@gmail.com';
const DEMO_MANAGER_PASSWORD = 'Sayat123456!';

export function saveLocalStaffUser(item: LocalStaffItem) {
  try {
    const raw = localStorage.getItem(LOCAL_STAFF_STORAGE_KEY);
    const list: LocalStaffItem[] = raw ? JSON.parse(raw) : [];
    const idx = list.findIndex(
      (x) =>
        (item.id && x.id === item.id) ||
        (item.email && x.email && x.email.toLowerCase() === item.email.toLowerCase())
    );
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...item, id: list[idx].id || item.id };
    } else {
      list.unshift(item);
    }
    localStorage.setItem(LOCAL_STAFF_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // игнорируем ошибки хранилища
  }
}

export function getLocalStaffUsers(): LocalStaffItem[] {
  try {
    const raw = localStorage.getItem(LOCAL_STAFF_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function AuthPage() {
  const [register, setRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const fillManagerCredentials = () => {
    setRegister(false);
    setEmail(DEMO_MANAGER_EMAIL);
    setPassword(DEMO_MANAGER_PASSWORD);
    setConfirm('');
    setError('');
  };

  const submit = async () => {
    setError('');
    if (!z.email().safeParse(email).success) {
      setError('Укажите корректный email');
      return;
    }
    if (password.length < 8) {
      setError('Пароль должен содержать минимум 8 символов');
      return;
    }
    if (register && (!name.trim() || password !== confirm)) {
      setError(!name.trim() ? 'Укажите полное имя' : 'Пароли не совпадают');
      return;
    }

    setBusy(true);
    const result = register
      ? await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name.trim(), role: 'manager' },
            emailRedirectTo: window.location.origin,
          },
        })
      : await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);

    if (result.error) {
      setError(
        result.error.message === 'Invalid login credentials'
          ? 'Неверный email или пароль'
          : result.error.message
      );
      return;
    }

    const displayName =
      (register ? name.trim() : '') ||
      (result.data.user?.user_metadata?.full_name as string) ||
      email.split('@')[0] ||
      'Руководитель';

    saveLocalStaffUser({
      id: result.data.user?.id || `local-user-${Date.now()}`,
      full_name: displayName,
      email: email.trim(),
      role: 'manager',
      created_at: result.data.user?.created_at || new Date().toISOString(),
    });

    if (!result.data.session) {
      setError('Подтвердите регистрацию по ссылке в email.');
      return;
    }

    await navigate({ to: '/' });
  };

  return (
    <div className="auth-panel">
      <Brand compact />
      <h1>{register ? 'Создать аккаунт' : 'С возвращением'}</h1>
      <p className="text-xs text-muted-foreground">
        {register
          ? 'Начните работать с цифровыми паспортами стада.'
          : 'Войдите в аккаунт вашего хозяйства.'}
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        {register && (
          <label className="form-field">
            Полное имя
            <input
              className="field-control"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>
        )}
        <label className="form-field">
          Email
          <input
            className="field-control"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label className="form-field">
          Пароль
          <input
            className="field-control"
            type="password"
            minLength={8}
            autoComplete={register ? 'new-password' : 'current-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {register && (
          <label className="form-field">
            Подтвердите пароль
            <input
              className="field-control"
              type="password"
              minLength={8}
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
            />
          </label>
        )}
        {error && (
          <p role="alert" className="text-xs text-destructive">
            {error}
          </p>
        )}
        <Button disabled={busy} type="submit">
          {busy ? 'Подождите...' : register ? 'Зарегистрироваться' : 'Войти'}
        </Button>
      </form>

      <div className="mt-5 text-center text-xs text-muted-foreground">
        {register ? 'Уже есть аккаунт?' : 'Нет аккаунта?'}{' '}
        <Button
          variant="link"
          className="h-auto px-1 text-xs"
          onClick={() => {
            setRegister(!register);
            setError('');
          }}
        >
          {register ? 'Войти' : 'Зарегистрироваться'}
        </Button>
      </div>

      {!register && (
        <div className="mt-5 rounded-lg border bg-muted/40 p-3 text-xs text-muted-foreground">
          <div className="font-medium text-foreground">Вход для проверки (Руководитель):</div>
          <div className="mt-1">Почта: {DEMO_MANAGER_EMAIL}</div>
          <div>Пароль: {DEMO_MANAGER_PASSWORD}</div>
          <Button
            type="button"
            variant="link"
            className="mt-1 h-auto px-0 text-xs"
            onClick={fillManagerCredentials}
          >
            Подставить данные руководителя
          </Button>
        </div>
      )}

      {register && (
        <p className="mt-5 text-[10px] leading-relaxed text-muted-foreground">
          На время проверки новым сотрудникам открыт полный доступ руководителя.
        </p>
      )}
    </div>
  );
}