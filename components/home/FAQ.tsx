"use client";

import { useState } from "react";
import { HOME_FAQS } from "./faqData";

const faqs = HOME_FAQS;

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" aria-labelledby="faq-heading" className="section grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
      <h2 id="faq-heading" className="font-display text-[clamp(30px,3.6vw,42px)] leading-[1.08]">Questions</h2>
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
