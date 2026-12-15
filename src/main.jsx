import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App';
import { PollsProvider } from './context/PollsContext';
import { createDefaultApi } from './api';
import './styles.css';

const api = createDefaultApi();

// HashRouter (addresses like /#/polls/p1) works on GitHub Pages
// without any server settings, also when the page is refreshed.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <PollsProvider api={api}>
        <App />
      </PollsProvider>
    </HashRouter>
  </StrictMode>,
);
