import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { EmptyState } from '../components/StateViews';

export default function NotFoundPage() {
  useDocumentTitle('Page not found');
  return (
    <EmptyState title="Page not found">
      <Link to="/">Go to all polls</Link>
    </EmptyState>
  );
}
