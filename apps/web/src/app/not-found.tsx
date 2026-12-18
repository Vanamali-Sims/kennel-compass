import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 py-16">
      <h1 className="display-condensed text-4xl">That page isn’t here</h1>
      <p className="mt-4 text-lg">The link may be old or mistyped. Try the breed directory, or take the quiz.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/breeds" className="btn btn-primary">Browse breeds</Link>
        <Link href="/quiz" className="btn btn-quiet">Take the quiz</Link>
      </div>
    </div>
  );
}
