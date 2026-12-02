import { useState } from 'react';
import { login, register } from '../services/api';

function AuthPage({ onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isRegistering = mode === 'register';

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const result = isRegistering
        ? await register(nickname, password)
        : await login(nickname, password);
      onAuthenticated(result.user);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  function changeMode(nextMode) {
    setMode(nextMode);
    setError('');
  }

  return (
    <section className="auth-card card" aria-labelledby="auth-title">
      <p className="eyebrow">مغامرتك الرمضانية تنتظرك</p>
      <h2 id="auth-title">{isRegistering ? 'إنشاء حساب جديد' : 'تسجيل الدخول'}</h2>
      <p className="auth-copy">
        سجّل باسم مستعار وكلمة مرور لحفظ مراحل لعبك والعودة إليها لاحقًا.
      </p>

      <div className="auth-tabs" role="group" aria-label="اختيار طريقة الدخول">
        <button
          aria-pressed={!isRegistering}
          className={!isRegistering ? 'auth-tab auth-tab--selected' : 'auth-tab'}
          onClick={() => changeMode('login')}
          type="button"
        >
          تسجيل الدخول
        </button>
        <button
          aria-pressed={isRegistering}
          className={isRegistering ? 'auth-tab auth-tab--selected' : 'auth-tab'}
          onClick={() => changeMode('register')}
          type="button"
        >
          حساب جديد
        </button>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="auth-field">
          <span>الاسم المستعار</span>
          <input
            autoComplete="username"
            autoFocus
            maxLength={24}
            onChange={(event) => setNickname(event.target.value)}
            placeholder="مثال: قمر_رمضان"
            required
            value={nickname}
          />
        </label>
        <label className="auth-field">
          <span>كلمة المرور</span>
          <input
            autoComplete={isRegistering ? 'new-password' : 'current-password'}
            maxLength={128}
            minLength={8}
            onChange={(event) => setPassword(event.target.value)}
            required
            type="password"
            value={password}
          />
        </label>
        {isRegistering && (
          <p className="auth-hint">
            اختر اسمًا مستعارًا، ولا تكتب اسمك الحقيقي. كلمة المرور 8 أحرف على الأقل.
          </p>
        )}
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="primary-button auth-submit" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'جارٍ التحقق…' : isRegistering ? 'إنشاء الحساب والبدء' : 'دخول إلى اللعبة'}
        </button>
      </form>

      <p className="auth-privacy">
        لا نطلب بريدًا إلكترونيًا أو معلومات شخصية. احفظ كلمة المرور لتتمكن من العودة إلى حسابك.
      </p>
    </section>
  );
}

export default AuthPage;
