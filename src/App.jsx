import { NavLink, Route, Routes } from 'react-router-dom';
import PollsList from './pages/PollsList';
import PollDetails from './pages/PollDetails';
import PollResults from './pages/PollResults';
import PollEdit from './pages/PollEdit';
import { Empty } from './components/StateViews';

export default function App() {
  return (
    <>
      <header>
        <nav className="container">
          <NavLink to="/" end>
            All polls
          </NavLink>
          <NavLink to="/new">New poll</NavLink>
        </nav>
      </header>

      <main className="container">
        <Routes>
          <Route path="/" element={<PollsList />} />
          <Route path="/new" element={<PollEdit />} />
          <Route path="/polls/:id" element={<PollDetails />} />
          <Route path="/polls/:id/edit" element={<PollEdit />} />
          <Route path="/polls/:id/results" element={<PollResults />} />
          <Route path="*" element={<Empty text="Page not found." />} />
        </Routes>
      </main>
    </>
  );
}
