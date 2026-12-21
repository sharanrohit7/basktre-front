const values = [
  { title: "Transparency", body: "Every response tells you which model answered, and your dashboard shows what it cost." },
  { title: "Privacy", body: "We never store prompts or model responses. We keep only what billing and operations need." },
  { title: "Simplicity", body: "One key, one wallet and the SDKs you already use." },
  { title: "Fairness", body: "Model prices are passed through with zero token markup. Top-ups carry a 4% platform fee, plus 18% GST and a 2% FX spread on INR payments, and every charge is shown before you pay." }
];

export default function Values() {
  return (
    <section className="mx-auto max-w-[1120px] px-6 py-16 lg:px-12 lg:py-20">
      <h2 className="font-display text-[clamp(28px,3.4vw,40px)] leading-[1.1]">What we hold ourselves to</h2>
      <dl className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
        {values.map((value) => (
          <div key={value.title} className="border-t border-[var(--text)] pt-4">
            <dt className="text-[16px] font-semibold">{value.title}</dt>
            <dd className="mt-1.5 text-[15px] leading-[1.6] text-[var(--text-2)]">{value.body}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
