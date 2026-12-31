import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="min-h-screen flex flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="font-display text-5xl font-bold">Page not found</h1>
      <Link to="/plants/" className="rounded-full bg-green-700 px-6 py-3 font-semibold">Browse plants</Link>
    </section>
  );
}
