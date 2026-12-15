import { useEffect } from 'react';

/** Custom hook: sets the browser tab title on every page. */
export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · Polls & Voting` : 'Polls & Voting';
  }, [title]);
}
