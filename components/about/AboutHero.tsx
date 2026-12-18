export default function AboutHero() {
  return (
    <section className="mx-auto max-w-[1120px] px-6 pb-16 pt-16 lg:px-12 lg:pt-24">
      <h1 className="font-display max-w-[16ch] text-[clamp(40px,5.4vw,64px)] leading-[1.02] tracking-[-0.035em]">
        AI models should be easy to reach and honest to pay for.
      </h1>
      <div className="mt-8 grid max-w-[900px] gap-6 text-[18px] leading-[1.65] text-[var(--text-2)] md:grid-cols-2">
        <p>
          Basktre is an API gateway that gives developers one key for a growing catalog of AI models, with automatic
          cost-aware routing, fallbacks and tool calling that works the same way across providers.
        </p>
        <p>
          We are in beta and building in the open. The aim is simple: make AI API access cheaper and more dependable
          without making it worse.
        </p>
      </div>
    </section>
  );
}
