import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../utils/format';

/** Connexion / inscription (JWT). Facultatif : l'achat en invité reste possible. */
export default function Auth() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = mode === 'login' ? await authApi.login(email, password) : await authApi.register(name, email, password);
      login(res.token, res.user);
      navigate('/');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="container section">
      <div className="card pad auth">
        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Connexion</button>
          <button role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>Inscription</button>
        </div>
        <form onSubmit={submit} className="stack">
          {mode === 'register' && (
            <label className="field"><span>Nom</span><input required value={name} onChange={(e) => setName(e.target.value)} /></label>
          )}
          <label className="field"><span>Adresse email</span><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <label className="field"><span>Mot de passe</span><input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} /></label>
          {error && <div className="alert alert--error">{error}</div>}
          <button className="btn btn--primary btn--block" disabled={busy}>{mode === 'login' ? 'Se connecter' : 'Créer mon compte'}</button>
        </form>
      </div>
    </section>
  );
}
