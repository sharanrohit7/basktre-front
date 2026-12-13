export default function MissionBand() {
  return (
    <section className="border-y border-[var(--border)] bg-[var(--surface-sunken)]">
      <div className="mx-auto grid max-w-[1120px] gap-8 px-6 py-16 lg:grid-cols-[1fr_1fr] lg:px-12 lg:py-20">
        <h2 className="font-display text-[clamp(28px,3.4vw,40px)] leading-[1.1]">Why Basktre exists</h2>
        <p className="max-w-[56ch] text-[17px] leading-[1.7] text-[var(--text-2)]">
          Teams often send every request to the most capable model, even when a faster and cheaper one would give the same
          answer. Agents make this worse: one task can mean dozens of model calls. Basktre picks a model that fits each
          request, keeps runs going when a provider fails, and shows exactly what every call cost.
        </p>
      </div>
    </section>
  );
}
