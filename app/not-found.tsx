import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-start justify-center gap-4 px-6 py-24">
      <p className="font-mono text-[14px] text-[var(--text-3)]">404</p>
      <h1 className="font-display text-[clamp(32px,5vw,44px)] leading-[1.05]">This page does not exist.</h1>
      <p className="text-[16px] text-[var(--text-2)]">The link may be out of date, or the page may have moved.</p>
      <div className="mt-2 flex gap-3">
        <Link href="/" className="btn-primary">Go to the home page</Link>
        <Link href="/docs" className="btn-secondary">Open the docs</Link>
      </div>
    </div>
  );
}
