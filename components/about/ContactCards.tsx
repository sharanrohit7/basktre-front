export default function ContactCards() {
  return (
    <section className="mx-auto max-w-[1120px] px-6 pb-24 lg:px-12">
      <div className="grid items-center gap-6 rounded-[var(--radius-lg)] border border-[var(--border)] p-8 lg:grid-cols-[1fr_auto] lg:p-10">
        <div>
          <h2 className="font-display text-[clamp(24px,2.8vw,32px)] leading-[1.1]">Get in touch</h2>
          <p className="mt-2 max-w-[52ch] text-[16px] leading-[1.65] text-[var(--text-2)]">
            We are a small team and read every message. Write to us with questions, bug reports or feature requests.
          </p>
        </div>
        <a href="mailto:tech@basktre.in" className="btn-primary">
          Email tech@basktre.in
        </a>
      </div>
    </section>
  );
}
