import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { usePolls } from '../context/PollsContext';
import { isErrorSimulated, setErrorSimulated } from '../api';

export default function Layout() {
  const { apiMode, reload } = usePolls();
  const [simulate, setSimulate] = useState(isErrorSimulated);

  function toggleSimulate(event) {
    setErrorSimulated(event.target.checked);
    setSimulate(event.target.checked);
    reload();
  }

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <div className="container header-inner">
          <NavLink to="/" className="brand">
            Polls &amp; Voting
          </NavLink>
          <nav aria-label="Main">
            <ul className="nav-list">
              <li>
                <NavLink to="/" end>
                  All polls
                </NavLink>
              </li>
              <li>
                <NavLink to="/polls/new">New poll</NavLink>
              </li>
            </ul>
          </nav>
        </div>
      </header>

      <main id="main" className="container" tabIndex={-1}>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span className="muted">
            Data:{' '}
            {apiMode === 'rest' ? 'json-server REST API' : 'public/db.json + browser localStorage'}
          </span>
          <label className="check">
            <input type="checkbox" checked={simulate} onChange={toggleSimulate} />
            Simulate API error (demo)
          </label>
        </div>
      </footer>
    </div>
  );
}
