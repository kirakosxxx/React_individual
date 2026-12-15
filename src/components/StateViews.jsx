// The three states: loading, error and empty result.

export function Loading() {
  return <p className="box" role="status">Loading…</p>;
}

export function ErrorBox({ message, onRetry }) {
  return (
    <div className="box error" role="alert">
      <p>{message}</p>
      <button onClick={onRetry}>Try again</button>
    </div>
  );
}

export function Empty({ text }) {
  return <p className="box">{text}</p>;
}
