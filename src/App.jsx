import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import PollsListPage from './pages/PollsListPage';
import PollDetailsPage from './pages/PollDetailsPage';
import ResultsPage from './pages/ResultsPage';
import PollFormPage from './pages/PollFormPage';
import NotFoundPage from './pages/NotFoundPage';

// All pages (routes) of the app.
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<PollsListPage />} />
        <Route path="polls/new" element={<PollFormPage />} />
        <Route path="polls/:id" element={<PollDetailsPage />} />
        <Route path="polls/:id/edit" element={<PollFormPage />} />
        <Route path="polls/:id/results" element={<ResultsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
