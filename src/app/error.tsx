"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="section">
      <div className="container-page max-w-2xl">
        <h1 className="heading">Something went wrong on our side</h1>
        <p className="lead mt-4">Please try again. If it keeps happening, tell us and we will fix it.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" onClick={reset} className="btn-primary">Try again</button>
          <Link href="/contact" className="btn-secondary">Tell us</Link>
          <Link href="/" className="btn-quiet self-center">Go to the home page</Link>
        </div>
      </div>
    </section>
  );
}
