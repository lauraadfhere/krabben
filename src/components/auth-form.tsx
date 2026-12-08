'use client';

import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {FormEvent, useState} from 'react';

export type AuthMessages = {
  account: string;
  admin: string;
  name: string;
  email: string;
  password: string;
  showPassword: string;
  hidePassword: string;
  continue: string;
  login: string;
  register: string;
  creatingAccount: string;
  signingIn: string;
  noAccount: string;
  haveAccount: string;
  switchToRegister: string;
  switchToLogin: string;
  noAdminAccess: string;
  tryAgain: string;
  forgotPassword: string;
  forgotTitle: string;
  forgotIntro: string;
  sendResetLink: string;
  sendingReset: string;
  resetSent: string;
  backToSignIn: string;
};

type AuthFormProps = {
  locale: string;
  audience: 'account' | 'admin';
  messages: AuthMessages;
  returnTo?: string;
};

export function AuthForm({locale, audience, messages, returnTo}: AuthFormProps) {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const isRegistering = audience === 'account' && mode === 'register';
  const isForgot = audience === 'account' && mode === 'forgot';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const formData = new FormData(event.currentTarget);
      const response = await fetch(isRegistering ? '/api/auth/register' : '/api/auth/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          name: formData.get('name'),
          email: formData.get('email'),
          password: formData.get('password'),
          locale
        })
      });

      const result = await response.json() as {error?: string};
      if (!response.ok) {
        setError(result.error ?? messages.tryAgain);
        return;
      }

      if (audience === 'admin') {
        const sessionResponse = await fetch('/api/auth/me');
        const session = await sessionResponse.json() as {
          user: {isAdmin: boolean} | null;
        };
        if (!session.user?.isAdmin) {
          await fetch('/api/auth/logout', {method: 'POST'});
          setError(messages.noAdminAccess);
          return;
        }
      }

      router.replace(audience === 'admin'
        ? `/${locale}/admin`
        : returnTo === `/${locale}/checkout` ? returnTo : `/${locale}/account`);
      router.refresh();
    } catch {
      setError(messages.tryAgain);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function requestReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const formData = new FormData(event.currentTarget);
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({email: formData.get('email'), locale})
      });
      if (!response.ok) {
        const result = await response.json() as {error?: string};
        setError(result.error ?? messages.tryAgain);
        return;
      }
      setResetSent(true);
    } catch {
      setError(messages.tryAgain);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className={`portal-panel${audience === 'account' ? ' auth-entry-card' : ''}`}>
      {audience === 'admin' && <p className="portal-eyebrow">{messages.admin}</p>}
      <h1>{isRegistering ? messages.register : isForgot ? messages.forgotTitle : messages.login}</h1>

      {isForgot && (resetSent ? (
        <>
          <p className="portal-success" role="status">{messages.resetSent}</p>
          <p className="portal-switch">
            <button
              className="portal-text-button"
              onClick={() => {setMode('login'); setResetSent(false);}}
              type="button"
            >
              {messages.backToSignIn}
            </button>
          </p>
        </>
      ) : (
        <>
          <p className="auth-forgot-intro">{messages.forgotIntro}</p>
          <form className="portal-form" onSubmit={requestReset}>
            <label>
              <span>{messages.email}</span>
              <input autoComplete="email" name="email" type="email" required />
            </label>
            {error && <p className="portal-error" role="alert">{error}</p>}
            <button className="portal-primary-button" disabled={isSubmitting} type="submit">
              {isSubmitting ? messages.sendingReset : messages.sendResetLink}
            </button>
          </form>
          <p className="portal-switch">
            <button
              className="portal-text-button"
              onClick={() => {setMode('login'); setError('');}}
              type="button"
            >
              {messages.backToSignIn}
            </button>
          </p>
        </>
      ))}
      {!isForgot && (<>
      <form className="portal-form" onSubmit={submit}>
        {isRegistering && (
          <label>
            <span>{messages.name}</span>
            <input autoComplete="name" name="name" maxLength={128} required />
          </label>
        )}
        <label>
          <span>{messages.email}</span>
          <input autoComplete="email" name="email" type="email" required />
        </label>
        <label>
          <span className="auth-password-label-row">
            <span>{messages.password}</span>
            <button
              aria-pressed={showPassword}
              className="auth-password-toggle"
              onClick={() => setShowPassword((visible) => !visible)}
              type="button"
            >
              {showPassword ? messages.hidePassword : messages.showPassword}
            </button>
          </span>
          <input
            autoComplete={isRegistering ? 'new-password' : 'current-password'}
            name="password"
            type={showPassword ? 'text' : 'password'}
            minLength={8}
            maxLength={256}
            required
          />
        </label>
        {audience === 'account' && mode === 'login' && (
          <p className="auth-forgot-row">
            <button
              className="portal-text-button"
              onClick={() => {setMode('forgot'); setError('');}}
              type="button"
            >
              {messages.forgotPassword}
            </button>
          </p>
        )}
        {error && <p className="portal-error" role="alert">{error}</p>}
        <button className="portal-primary-button" disabled={isSubmitting} type="submit">
          {isSubmitting
            ? isRegistering ? messages.creatingAccount : messages.signingIn
            : isRegistering ? messages.register : messages.continue}
        </button>
      </form>

      {audience === 'account' && (
        <p className="portal-switch">
          {isRegistering ? messages.haveAccount : messages.noAccount}{' '}
          <button
            className="portal-text-button"
            onClick={() => {
              setMode(isRegistering ? 'login' : 'register');
              setError('');
            }}
            type="button"
          >
            {isRegistering ? messages.switchToLogin : messages.switchToRegister}
          </button>
        </p>
      )}
      {audience === 'admin' && (
        <p className="portal-switch">
          <Link className="portal-text-button" href={`/${locale}/account/access`}>
            {messages.account}
          </Link>
        </p>
      )}
      </>)}
    </section>
  );
}

export function SignOutButton({label, iconOnly}: {label: string; iconOnly?: boolean}) {
  const router = useRouter();
  const [error, setError] = useState('');

  async function signOut() {
    const response = await fetch('/api/auth/logout', {method: 'POST'});
    if (!response.ok) {
      setError('Sign out failed. Please try again.');
      return;
    }
    router.replace('/');
    router.refresh();
  }

  return (
    <span className="sign-out-wrap">
      <button
        aria-label={iconOnly ? label : undefined}
        className={iconOnly ? 'admin-icon-button' : 'portal-secondary-button'}
        onClick={signOut}
        title={iconOnly ? label : undefined}
        type="button"
      >
        {iconOnly ? (
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        ) : label}
      </button>
      {error && <span className="portal-error" role="alert">{error}</span>}
    </span>
  );
}
