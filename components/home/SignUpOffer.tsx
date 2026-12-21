import Link from "next/link";
import GetKeyButton from "@/components/auth/GetKeyButton";

const terms = ["No card needed", "Eligible new accounts", "Works on every live model", "Or BYOK for $0"];

/** Closing call to action. #start-building stays as an anchor for external links. */
export default function SignUpOffer() {
  return (
    <section id="start-building" aria-labelledby="start-building-title" className="bg-[var(--ink)] text-white">
      <div id="launch-offer" className="mx-auto grid max-w-[1120px] items-center gap-10 px-6 py-20 lg:grid-cols-[1fr_auto] lg:px-12 lg:py-24">
        <div>
          <h2 id="start-building-title" className="font-display max-w-[20ch] text-[clamp(32px,4vw,48px)] leading-[1.05]">
            Your first $1 of model calls is on us.
          </h2>
          <p className="mt-4 max-w-[48ch] text-[17px] leading-[1.65] text-white/75">
            Sign up with email, GitHub or Google. Create a key, point your agent at Basktre, and send your first
            streamed request in a couple of minutes.
          </p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {terms.map((t) => (
              <li key={t} className="rounded-full border border-white/20 px-3 py-1 text-[14px] text-white/80">
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col items-start gap-4">
          <GetKeyButton mode="signup" variant="white" />
          <Link href="/docs/quickstart" className="py-1 text-[15px] text-white/80 underline-offset-4 hover:text-white hover:underline">
            Read the quickstart
          </Link>
        </div>
      </div>
    </section>
  );
}
