"use client";

import { useState } from "react";

const faqs = [
  {
    question: "How does pricing work?",
    answer:
      "You choose how much credit to buy and a 4% platform fee is added on top at checkout (plus applicable GST). Every dollar of credit added to your wallet is spent on model calls at each model's listed per-token price, with no markup, per-request fee or subscription."
  },
  {
    question: "Can I use Basktre for agents that call tools?",
    answer:
      "Yes. Send tool definitions in the OpenAI or Anthropic format. Tool choice and parallel tool calls work on models that support them, and tool-call arguments stream as they are generated. The model catalog shows tool support for each model."
  },
  {
    question: "What happens when a model fails?",
    answer:
      "Set up to 3 fallbacks for any model in your workspace settings. If the model fails before it starts answering, Basktre tries the fallbacks in order. The response tells you which model answered and which one it replaced."
  },
  {
    question: "How does auto routing work?",
    answer:
      'Send model "auto" and Basktre picks a cost-effective model that can handle the request. Send a session ID to keep a whole conversation on the same model. Routing does not guarantee a particular saving or quality, so pin a model whenever exact behaviour matters.'
  },
  {
    question: "Is my data safe?",
    answer:
      "Prompt and response content is not stored. Basktre keeps token counts for billing and the model used and latency for operations. Each model provider's own data policy still applies to the request."
  },
  {
    question: "Do I need my own provider API keys?",
    answer:
      "No. One Basktre key works with every available model. If you prefer to use your own OpenAI, Anthropic or DeepSeek keys, add them under Provider keys and keep calling Basktre with the same key."
  },
  {
    question: "Which models are available?",
    answer:
      "OpenAI GPT and reasoning models, Anthropic Claude, and DeepSeek. Availability can change during the beta, so check the models page for the current list and prices."
  }
];

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="section grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
      <h2 className="font-display text-[clamp(30px,3.6vw,42px)] leading-[1.08]">Questions</h2>
      <div className="border-t border-[var(--border)]">
        {faqs.map((faq, idx) => {
          const isOpen = open === idx;
          return (
            <div key={faq.question} className="border-b border-[var(--border)]">
              <h3>
                <button
                  className="flex w-full items-center justify-between gap-4 py-5 text-left text-[16px] font-medium"
                  aria-expanded={isOpen}
                  aria-controls={`faq-${idx}`}
                  onClick={() => setOpen(isOpen ? null : idx)}
                >
                  {faq.question}
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    aria-hidden="true"
                    className={`flex-shrink-0 text-[var(--text-3)] transition-transform ${isOpen ? "rotate-45" : ""}`}
                  >
                    <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                </button>
              </h3>
              <div id={`faq-${idx}`} hidden={!isOpen}>
                <p className="max-w-[62ch] pb-5 text-[15px] leading-[1.7] text-[var(--text-2)]">{faq.answer}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
