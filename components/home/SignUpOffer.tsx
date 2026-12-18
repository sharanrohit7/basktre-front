import GoogleSignInButton from "@/components/ui/GoogleSignInButton";

const terms = ["No credit card", "Credited instantly", "Works on every live model", "Credit does not expire"];

export default function SignUpOffer() {
  return (
    <section id="launch-offer" aria-labelledby="launch-offer-title" className="mx-auto max-w-[1120px] px-6 lg:px-12">
      <div className="grid items-center gap-10 rounded-[var(--radius-lg)] border border-[var(--accent-border)] bg-[var(--accent-light)] p-8 lg:grid-cols-[1fr_auto] lg:p-14">
        <div>
          <h2 id="launch-offer-title" className="font-display text-[clamp(30px,3.6vw,42px)] leading-[1.08]">
            Your first $1 of model calls is free.
          </h2>
          <p className="mt-4 max-w-[52ch] text-[17px] leading-[1.65] text-[var(--text-2)]">
            Sign up with Google and $1 lands in your wallet straight away. Spend it on any available model at its listed
            price, with no Basktre markup per token.
          </p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {terms.map((t) => (
              <li key={t} className="rounded-full border border-[var(--accent-border)] bg-white px-3 py-1 text-[14px] text-[var(--text-2)]">
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-[var(--radius-lg)] bg-white p-6 shadow-[var(--shadow-md)]">
          <p className="text-[14px] text-[var(--text-2)]">Launch credit</p>
          <p className="mt-1 font-mono text-[44px] font-medium leading-none">$1.00</p>
          <div className="mt-5">
            <GoogleSignInButton />
          </div>
        </div>
      </div>
    </section>
  );
}
