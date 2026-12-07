import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './shared/NexoraUI.css';
import './shared/Auth.css';
import './Registration.css';
import NexoraBrand from './shared/NexoraBrand';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';
const INITIAL_EMPLOYEE = { empId: '', empName: '', designation: '', stack: '', password: '' };

function Registration() {
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(INITIAL_EMPLOYEE);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (event) => {
    setEmployee((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const sendData = async (event) => {
    event.preventDefault();
    setError('');

    const numericEmployeeId = Number(employee.empId);
    if (!Number.isSafeInteger(numericEmployeeId) || numericEmployeeId <= 0) {
      setError('Enter a valid numeric employee ID.');
      return;
    }

    setLoading(true);
    const employeeData = {
      empId: numericEmployeeId,
      empName: employee.empName.trim(),
      designation: employee.designation.trim(),
      stack: employee.stack.trim(),
      password: employee.password,
    };

    try {
      const response = await fetch(`${API_BASE_URL}/v1/user/addemp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(employeeData),
      });
      const result = await response.text();
      if (!response.ok) throw new Error(result || `Registration failed (${response.status})`);
      if (!/employee is added successfully/i.test(result)) {
        throw new Error(result || 'The server did not confirm employee registration.');
      }
      navigate('/Login', {
        replace: true,
        state: { registrationSuccess: 'Your employee account has been created. Sign in with your employee ID and password.' },
      });
    } catch (requestError) {
      setError(requestError instanceof TypeError
        ? `Cannot reach the backend at ${API_BASE_URL}. Start the Spring Boot service and try again.`
        : requestError.message || 'Could not complete registration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="nexora-page nx-auth nx-registration-page">
      <aside className="nx-auth__showcase" aria-label="Nexora employee platform">
        <NexoraBrand subtitle />
        <div className="nx-auth__pitch">
          <span className="nx-auth__eyebrow">A BETTER WAY TO SHOW UP</span>
          <h1>Bring your workday <span>into focus.</span></h1>
          <p>Create your Nexora access once. Your profile, attendance and payroll tools will be ready when you need them.</p>
          <div className="nx-registration__steps" aria-label="Account setup steps">
            <div className="nx-registration__step nx-registration__step--current"><span>01</span><div><strong>Your details</strong><small>Tell us who you are</small></div><b aria-hidden="true">NOW</b></div>
            <div className="nx-registration__step"><span>02</span><div><strong>Secure your access</strong><small>Choose your password</small></div></div>
            <div className="nx-registration__step"><span>03</span><div><strong>Get to work</strong><small>Open your workspace</small></div></div>
          </div>
        </div>
        <div className="nx-auth__showcase-footer"><span>Small details. Smoother days.</span><span>NEXORA / 02</span></div>
      </aside>

      <section className="nx-auth__panel">
        <div className="nx-auth__inner">
          <div className="nx-auth__mobile-brand"><NexoraBrand subtitle /></div>
          <header className="nx-auth__heading">
            <span className="nx-auth__eyebrow">CREATE YOUR ACCESS / 01</span>
            <h2>Start with the basics.</h2>
            <p>Use the employee details registered with your organisation.</p>
          </header>

          <form className="nx-auth__form nx-registration-form" onSubmit={sendData}>
            <div className="nx-auth__field">
              <label htmlFor="registration-emp-id">Employee ID</label>
              <div className="nx-auth__input-wrap"><span className="nx-auth__input-mark" aria-hidden="true">ID</span><input id="registration-emp-id" name="empId" type="number" min="1" step="1" inputMode="numeric" autoComplete="off" placeholder="Your assigned ID" value={employee.empId} onChange={handleChange} required /></div>
            </div>
            <div className="nx-auth__field">
              <label htmlFor="registration-name">Full name</label>
              <div className="nx-auth__input-wrap"><span className="nx-auth__input-mark" aria-hidden="true">ME</span><input id="registration-name" name="empName" type="text" autoComplete="name" placeholder="As listed by your organisation" value={employee.empName} onChange={handleChange} required /></div>
            </div>
            <div className="nx-registration-form__split">
              <div className="nx-auth__field">
                <label htmlFor="registration-designation">Role / designation</label>
                <div className="nx-auth__input-wrap"><span className="nx-auth__input-mark" aria-hidden="true">RO</span><input id="registration-designation" name="designation" type="text" placeholder="e.g. Analyst" value={employee.designation} onChange={handleChange} required /></div>
              </div>
              <div className="nx-auth__field">
                <label htmlFor="registration-stack">Team / stack</label>
                <div className="nx-auth__input-wrap"><span className="nx-auth__input-mark" aria-hidden="true">TM</span><input id="registration-stack" name="stack" type="text" placeholder="e.g. Operations" value={employee.stack} onChange={handleChange} required /></div>
              </div>
            </div>
            <div className="nx-auth__field">
              <label htmlFor="registration-password">Create password</label>
              <div className="nx-auth__input-wrap">
                <span className="nx-auth__input-mark" aria-hidden="true">PW</span>
                <input id="registration-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Choose a password" value={employee.password} onChange={handleChange} required />
                <button className="nx-auth__toggle" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? 'Hide' : 'Show'}</button>
              </div>
            </div>

            {error && <div className="nexora-alert" role="alert"><span className="nexora-alert__icon">!</span><span>{error}</span></div>}
            <button className="nexora-button nx-auth__submit" type="submit" disabled={loading}>
              <span>{loading ? 'Creating your access...' : 'Create employee access'}</span>
              {loading ? <span className="nexora-spinner" aria-hidden="true" /> : <span aria-hidden="true">&rarr;</span>}
            </button>
          </form>

          <p className="nx-auth__switch">Already part of Nexora? <Link className="nx-auth__text-link" to="/Login">Sign in</Link></p>
          <div className="nx-auth__bottom">&copy; {new Date().getFullYear()} Nexora <span>/</span> Employee workspace</div>
        </div>
      </section>
    </main>
  );
}

export default Registration;
