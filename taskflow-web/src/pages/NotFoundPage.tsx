// src/pages/NotFoundPage.tsx
import { Link } from "react-router";

export default function NotFoundPage() {
  return (
    <main className="not-found-page mx-auto max-w-md p-8 text-center">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <Link to="/" className="mt-4 inline-block text-blue-600 hover:underline">
        Go to dashboard
      </Link>
    </main>
  );
}
