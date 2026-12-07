import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './shared/NexoraUI.css';
import './shared/Auth.css';
import './Login.css';
import NexoraBrand from './shared/NexoraBrand';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [credentials, setCredentials] = useState({ admission_no: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const registrationSuccess = location.state?.registrationSuccess || '';

  const handleChange = (event) => {
    setCredentials((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/v1/user/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ empId: Number(credentials.admission_no), password: credentials.password }),
      });
      const responseText = await response.text();
      let result = responseText;
      try { result = responseText ? JSON.parse(responseText) : null; } catch { /* API can return plain text. */ }

      if (!response.ok) {
        const message = typeof result === 'string' ? result : result?.message || result?.error;
        throw new Error(message || `Login failed (${response.status})`);
      }
      if (!result || typeof result !== 'object' || !result.empId) {
        throw new Error(typeof result === 'string' ? result : 'The server returned an invalid employee profile.');
      }

      sessionStorage.setItem('hrmsEmployee', JSON.stringify(result));
      navigate('/Dashboard', { state: { employee: result }, replace: true });
    } catch (requestError) {
      setError(requestError instanceof TypeError
        ? `Cannot reach the backend at ${API_BASE_URL}. Start the Spring Boot service and allow requests from this frontend origin.`
        : requestError.message || 'Could not connect to the server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="nexora-page nx-auth nx-login-page">
      <aside className="nx-auth__showcase" aria-label="Nexora employee platform">
        <NexoraBrand subtitle />
        <div className="nx-auth__pitch">
          <span className="nx-auth__eyebrow">YOUR PEOPLE WORKSPACE</span>
          <h1>Make space for <span>good work.</span></h1>
          <p>A clear home for the details that keep your workday moving. Pick up where you left off and get back to what matters.</p>
          <div className="nx-login__signals" aria-hidden="true">
            <div className="nx-login__signal"><span>01</span><div><strong>Your profile</strong><small>One reliable source</small></div></div>
            <div className="nx-login__signal"><span>02</span><div><strong>Your attendance</strong><small>Today's record, ready</small></div></div>
            <div className="nx-login__signal"><span>03</span><div><strong>Your payroll</strong><small>History within reach</small></div></div>
          </div>
        </div>
        <div className="nx-auth__showcase-footer"><span>Built for the work behind the work.</span><span>NEXORA / 01</span></div>
      </aside>

      <section className="nx-auth__panel">
        <div className="nx-auth__inner">
          <div className="nx-auth__mobile-brand"><NexoraBrand subtitle /></div>
          <header className="nx-auth__heading">
            <span className="nx-auth__eyebrow">EMPLOYEE ACCESS / 01</span>
            <h2>Welcome back.</h2>
            <p>Sign in with the employee ID provided by your organisation.</p>
          </header>

          <form className="nx-auth__form" onSubmit={handleSubmit}>
            {registrationSuccess && <div className="nexora-alert nexora-alert--success" role="status"><span className="nexora-alert__icon" aria-hidden="true">OK</span><span>{registrationSuccess}</span></div>}
            <div className="nx-auth__field">
              <label htmlFor="login-admission-number">Employee ID</label>
              <div className="nx-auth__input-wrap">
                <span className="nx-auth__input-mark" aria-hidden="true">ID</span>
                <input type="text" id="login-admission-number" name="admission_no" autoComplete="username" inputMode="numeric" placeholder="Your employee ID" value={credentials.admission_no} onChange={handleChange} required />
              </div>
            </div>
            <div className="nx-auth__field">
              <label htmlFor="login-password">Password</label>
              <div className="nx-auth__input-wrap">
                <span className="nx-auth__input-mark" aria-hidden="true">PW</span>
                <input type={showPassword ? 'text' : 'password'} id="login-password" name="password" autoComplete="current-password" placeholder="Your password" value={credentials.password} onChange={handleChange} required />
                <button className="nx-auth__toggle" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? 'Hide' : 'Show'}</button>
              </div>
            </div>
            {error && <div className="nexora-alert" role="alert"><span className="nexora-alert__icon">!</span><span>{error}</span></div>}
            <div className="nx-auth__row"><span className="nx-auth__hint">Your account is managed by your organisation.</span></div>
            <button className="nexora-button nx-auth__submit" type="submit" disabled={loading}>
              <span>{loading ? 'Signing in...' : 'Continue to workspace'}</span>
              {loading ? <span className="nexora-spinner" aria-hidden="true" /> : <span aria-hidden="true">&rarr;</span>}
            </button>
          </form>

          <div className="nx-auth__divider">First time here?</div>
          <Link className="nexora-button nexora-button--light nx-auth__alternate" to="/Registration">Create your employee account <span aria-hidden="true">&rarr;</span></Link>
          <p className="nx-auth__switch">Need access? <span className="nx-auth__text-link">Contact your HR administrator</span></p>
          <div className="nx-auth__bottom">&copy; {new Date().getFullYear()} Nexora <span>/</span> Employee workspace</div>
        </div>
      </section>
    </main>
  );
}

export default Login;
