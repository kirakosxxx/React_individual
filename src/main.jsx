import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { PollsProvider } from './PollsContext';
import App from './App';
import './styles.css';

// HashRouter: addresses look like /#/polls/p1 and work on GitHub Pages after refresh
createRoot(document.getElementById('root')).render(
  <HashRouter>
    <PollsProvider>
      <App />
    </PollsProvider>
  </HashRouter>,
);
