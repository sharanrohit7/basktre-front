import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "next/link";
import { SeoPage } from "@/components/seo/SeoPage";
import { RichText } from "@/components/seo/RichText";
import { GUIDES, UNTESTED_GUIDES } from "@/lib/guides";

export const metadata: Metadata = {
  title: "Coding Agent Guides: Claude Code, Codex CLI, Aider",
  description:
    "Tested setups for Claude Code, Codex CLI, OpenCode, Aider and the Cline CLI on GPT, Claude and DeepSeek through one streaming gateway.",
  alternates: { canonical: "/guides" }
};

const faqs = [
  {
    question: "What does tested mean here?",
    answer:
      "We ran the agent on real code changes through Basktre in December 2026: reading files, calling tools, editing and running tests, with the settings on its guide page. Agents change often, so tell us at tech@basktre.in if a setting stops working."
  },
  {
    question: "Why is there no DeepSeek Harness guide yet?",
    answer:
      "DeepSeek Harness passed our December 2026 tests, but we are still writing up the exact configuration. Its guide will appear here and in llms.txt once it is published."
  }
];

export default function GuidesPage() {
  return (
    <SeoPage
      path="/guides"
      title="Coding agent guides"
      intro="Basktre works with Claude Code, Codex CLI, OpenCode, Aider, the Cline CLI and DeepSeek Harness, which we ran on real code changes in December 2026. Each guide gives the base URL, the config, and the limits we hit. Setup notes for two editor extensions are below, marked untested."
      faqs={faqs}
      updated="2026-12-21"
    >
      <h2>Which agents have tested guides?</h2>
      <p className="answer">
        Five agents have full, step-by-step setup guides. Claude Code uses the Anthropic-compatible endpoint at <code>https://api.basktre.in</code>.
        Codex CLI, OpenCode, Aider and the Cline CLI use the OpenAI-compatible endpoint at <code>https://api.basktre.in/v1</code>.
        All of them stream every request, which Basktre requires.
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Agent</th><th>Base URL</th><th>Endpoint</th></tr>
          </thead>
          <tbody>
            {GUIDES.map((g) => (
              <tr key={g.slug}>
                <td><Link href={`/guides/${g.slug}`}>{g.name}</Link></td>
                <td><code>{g.baseUrl}</code></td>
                <td><code>{g.endpoint}</code></td>
              </tr>
            ))}
            <tr>
              <td>DeepSeek Harness</td>
              <td colSpan={2}>Tested, December 2026. Setup guide coming soon.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Untested setup guides</h2>
      <p className="answer">
        We have not tested these editor extensions through Basktre yet. The settings below follow each extension&apos;s
        documented OpenAI Compatible provider and should work, but treat them as a starting point. If something breaks,
        email tech@basktre.in and we will fix the notes.
      </p>
      {UNTESTED_GUIDES.map((g) => (
        <Fragment key={g.name}>
          <h3>
            {g.name} <span className="ml-1 rounded-full bg-[var(--warn-light)] px-2 py-0.5 align-middle text-[12px] font-medium text-[var(--warn)]">Untested</span>
          </h3>
          <ol>
            {g.steps.map((s) => (
              <li key={s}><RichText text={s} /></li>
            ))}
          </ol>
          <p><RichText text={g.note} /></p>
        </Fragment>
      ))}
    </SeoPage>
  );
}
