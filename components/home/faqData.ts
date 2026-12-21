/** Homepage FAQ. Shared by the accordion and the FAQPage JSON-LD. */
export const HOME_FAQS = [
  {
    question: "Which coding agents work with Basktre?",
    answer:
      "Claude Code, Codex CLI, OpenCode, Aider, the Cline CLI and DeepSeek Harness. Each has a step-by-step guide on the guides page, run on real code changes through Basktre, with the month we last tested it. We also publish setup notes for the Cline and Roo Code editor extensions, which we have not tested yet."
  },
  {
    question: "Do requests have to stream?",
    answer:
      "Yes. Basktre is streaming-only. Every inference request must set stream: true and the reply arrives as server-sent events. A non-streaming request gets HTTP 400. Coding agents and the official OpenAI and Anthropic SDKs stream when you ask them to."
  },
  {
    question: "What does BYOK cost?",
    answer:
      "Nothing from Basktre. Add your own OpenAI, Anthropic or DeepSeek keys to a BYOK workspace and your provider bills you directly. There is no per-token fee and no monthly call cap. Limits are 300 requests per minute and 50 concurrent streams per workspace."
  },
  {
    question: "How do top-ups and fees work?",
    answer:
      "Managed workspaces spend from a USD wallet at each model's listed price, with zero token markup. You top up in INR through Cashfree, and UPI works. A top-up adds a 4% platform fee, 18% GST on credit plus fee, and a 2% FX spread on the conversion. GST invoices are available on request."
  },
  {
    question: "Does Basktre store my prompts or code?",
    answer:
      "No. Prompt and response bodies pass through and are not stored. Basktre keeps token counts, cost, the model used, status and timing for billing. The model provider's own data terms still apply to each request."
  },
  {
    question: "Which models are available?",
    answer:
      "Models from OpenAI, Anthropic and DeepSeek, and nothing else for now. Basktre handles text in, and text and tool calls out. The models page lists every live model with its price and what it supports."
  },
  {
    question: "What happens when a model or a key fails?",
    answer:
      "If a provider key fails before streaming starts, Basktre tries your next key for that provider. If the model still cannot answer, it moves to the fallback models you set for it, up to three. The response headers name the model that answered."
  },
  {
    question: "How does model auto work?",
    answer:
      "In a managed workspace, send model auto and Basktre picks a cost-effective model that supports the tools you sent, then keeps it for the rest of the conversation. BYOK workspaces cannot use auto. Name a model whenever exact behaviour matters."
  }
];
