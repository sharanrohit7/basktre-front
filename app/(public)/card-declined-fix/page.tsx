import type { Metadata } from "next";
import Link from "next/link";
import { SeoPage } from "@/components/seo/SeoPage";

export const metadata: Metadata = {
  title: "AI API Card Declined in India? Fixes for OpenAI, Claude & DeepSeek",
  description:
    "Why Indian debit and credit cards get declined on foreign AI API billing pages, how to fix it in your bank app, and how to pay for the same models over UPI.",
  alternates: { canonical: "/card-declined-fix" }
};

const faqs = [
  {
    question: "Is Basktre the same as an OpenAI or Anthropic account?",
    answer:
      "No. Basktre is a separate gateway with its own key and wallet. It calls OpenAI, Anthropic and DeepSeek models for you, but it does not top up or unlock your account on those providers' own consoles."
  },
  {
    question: "Does Basktre store my prompts?",
    answer: "No. Prompt and response bodies pass through and are not stored. Basktre keeps token counts, cost and timing for billing."
  }
];

export default function Page() {
  return (
    <SeoPage
      path="/card-declined-fix"
      title="Card declined on an AI API? Fixes for Indian cards"
      intro="Indian cards are often declined on foreign AI billing pages because international online use is switched off, the bank blocks recurring foreign charges, or a fraud check stops the payment. Turn on international online usage in your bank app and retry. If it still fails, pay for the same models in rupees over UPI."
      faqs={faqs}
      updated="2026-12-21"
    >
      <h2>Why do Indian cards get declined on AI API billing pages?</h2>
      <p className="answer">
        Banks in India usually issue cards with international online transactions turned off, and you have to switch
        them on yourself. Recurring or auto-recharge charges from foreign merchants also face extra e-mandate checks
        that many overseas billing systems do not support. Some debit cards cannot pay abroad at all.
      </p>

      <h2>How do I fix a declined card?</h2>
      <p className="answer">
        Most declines clear once international online usage is on and the limit is high enough. Work through the
        checks below in order, retrying the payment after each one. If the bank still blocks the charge, call them to
        approve the merchant, or use a different card, ideally a credit card.
      </p>
      <ol>
        <li>In your bank app or net banking, turn on <strong>international</strong> and <strong>online</strong> transactions for the card.</li>
        <li>Raise the international transaction limit above the amount you are paying.</li>
        <li>Pay a one-off amount instead of turning on auto-recharge, which needs a recurring mandate.</li>
        <li>Make the billing address match the one your bank holds.</li>
        <li>Try a credit card instead of a debit card, or a card on a different network.</li>
        <li>Call the bank and ask them to allow the merchant, then retry within a few minutes.</li>
      </ol>

      <h2>Can I use these models without a foreign card?</h2>
      <p className="answer">
        Yes. Basktre gives you one API key for OpenAI, Anthropic and DeepSeek models, paid in rupees over UPI. You top
        up a USD wallet through Cashfree and spend it at listed model prices with zero token markup. Each top-up shows
        the 4% fee, 18% GST and 2% FX spread before you pay.
      </p>
      <p>
        See <Link href="/upi-llm-api">paying for LLM APIs with UPI</Link> for a worked example. New accounts get $1 of
        free credit to try it first.
      </p>

      <h2>Will my code or agent need to change?</h2>
      <p className="answer">
        Only the base URL and the key. Point OpenAI SDKs and agents at <code>https://api.basktre.in/v1</code>, or
        Anthropic SDKs and Claude Code at <code>https://api.basktre.in</code>, and use a Basktre key. Every request must
        stream, which coding agents already do. Model names become Basktre catalog tags such as <code>gpt-5.2</code>.
      </p>
      <p>
        Agent-specific steps are in the <Link href="/guides">coding agent guides</Link>.
      </p>
    </SeoPage>
  );
}
