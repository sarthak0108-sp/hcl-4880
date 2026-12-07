import { Link } from 'react-router-dom';
import './shared/NexoraUI.css';
import './shared/Auth.css';
import './Home.css';
import NexoraBrand from './shared/NexoraBrand';

const features = [
  { icon: '01', title: 'Know where you stand', description: 'See your attendance at a glance and keep your daily record up to date.' },
  { icon: '02', title: 'Keep your details close', description: 'Find the employee information connected to your account in one place.' },
  { icon: '03', title: 'A simpler workday', description: 'Move between your profile, attendance and payroll without the clutter.' },
];

function Home() {
  return (
    <main className="nexora-page nx-home">
      <header className="nx-home__header">
        <NexoraBrand subtitle />
        <nav className="nx-home__nav" aria-label="Main navigation">
          <a href="#features">Explore</a>
          <Link to="/Login">Sign in</Link>
          <Link className="nexora-button nx-home__nav-cta" to="/Registration">Create account <span aria-hidden="true">&rarr;</span></Link>
        </nav>
      </header>

      <section className="nx-home__hero">
        <div className="nx-home__copy">
          <span className="nx-auth__eyebrow">NEXORA / PEOPLE OPERATIONS</span>
          <h1>Work feels better <span>in rhythm.</span></h1>
          <p>Your employee essentials, brought together in a workspace that keeps the day moving. Review your profile, mark attendance and stay up to date.</p>
          <div className="nx-home__actions">
            <Link className="nexora-button" to="/Login">Enter your workspace <span aria-hidden="true">&rarr;</span></Link>
            <Link className="nx-home__secondary" to="/Registration">New to Nexora? Join here</Link>
          </div>
          <div className="nx-home__trust"><span className="nx-home__trust-icon" aria-hidden="true">&#10003;</span> Designed around the people doing the work.</div>
        </div>

        <div className="nx-home__visual" aria-label="Illustration of the employee workspace">
          <div className="nx-home__orb nx-home__orb--one" />
          <div className="nx-home__orb nx-home__orb--two" />
          <div className="nx-home__preview">
            <div className="nx-home__preview-top">
              <div><small>MONDAY / YOUR SPACE</small><strong>A good day starts here.</strong></div>
              <span className="nx-home__preview-avatar">N</span>
            </div>
            <div className="nx-home__preview-attendance">
              <div><small>ATTENDANCE</small><strong>Make today count.</strong><span>One tap to keep your record current.</span></div>
              <span className="nx-home__clock" aria-hidden="true">&#9719;</span>
            </div>
            <div className="nx-home__preview-grid">
              <div><span className="nx-home__tile-icon">01</span><small>YOUR PROFILE</small><strong>Details in one place</strong></div>
              <div><span className="nx-home__tile-icon nx-home__tile-icon--yellow">02</span><small>YOUR TIME</small><strong>Attendance, made clear</strong></div>
            </div>
            <div className="nx-home__preview-footer"><span /> A little more room to focus</div>
          </div>
          <div className="nx-home__floating-note"><span aria-hidden="true">&#10022;</span><div><strong>Everything in rhythm</strong><small>Your workday essentials</small></div></div>
        </div>
      </section>

      <section className="nx-home__features" id="features">
        <div className="nx-home__section-heading">
          <span className="nx-auth__eyebrow">YOUR DAY, ORGANIZED</span>
          <h2>Less time looking. More time doing.</h2>
        </div>
        <div className="nx-home__feature-grid">
          {features.map((feature, index) => (
            <article key={feature.title}>
              <span className={`nx-home__feature-icon ${index === 1 ? 'nx-home__feature-icon--yellow' : ''} ${index === 2 ? 'nx-home__feature-icon--dark' : ''}`}>{feature.icon}</span>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </article>
          ))}
        </div>
      </section>
      <footer className="nx-home__footer">&copy; {new Date().getFullYear()} Nexora <span aria-hidden="true">/</span> People, made more connected.</footer>
    </main>
  );
}

export default Home;
