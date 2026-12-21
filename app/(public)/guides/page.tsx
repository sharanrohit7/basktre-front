import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "next/link";
import { SeoPage } from "@/components/seo/SeoPage";
import { RichText } from "@/components/seo/RichText";
import { GUIDES, UNTESTED_GUIDES } from "@/lib/guides";

export const metadata: Metadata = {
  title: "Coding Agent Guides: Claude Code, Codex CLI, Aider",
  description:
    "Setup guides for Claude Code, Codex CLI, OpenCode, Aider, the Cline CLI and DeepSeek Harness on GPT, Claude and DeepSeek through one streaming gateway.",
  alternates: { canonical: "/guides" }
};

const faqs = [
  {
    question: "What does tested mean here?",
    answer:
      "We ran the agent on real code changes through Basktre, reading files, calling tools and editing code, with the settings on its guide page. Each guide shows the month we last ran it. Agents change often, so tell us at tech@basktre.in if a setting stops working."
  },
  {
    question: "Do the Claude and Codex desktop apps work?",
    answer:
      "We have not tested them yet. The Claude desktop app has its own gateway setting and ignores the Claude Code environment variables, and the Codex app changes the default provider for the Codex CLI too. Their guides will appear here once we have run them."
  }
];

export default function GuidesPage() {
  return (
    <SeoPage
      path="/guides"
      title="Coding agent guides"
      intro="Basktre works with Claude Code, Codex CLI, OpenCode, Aider, the Cline CLI and DeepSeek Harness. Each guide gives the base URL, the config, the limits we hit, and the month we last ran it on real code changes. Setup notes for two editor extensions are below, marked untested."
      faqs={faqs}
      updated="2026-12-21"
    >
      <h2>Which agents have setup guides?</h2>
      <p className="answer">
        Six agents have full, step-by-step setup guides. Claude Code uses the Anthropic-compatible endpoint at <code>https://api.basktre.in</code>.
        Codex CLI, OpenCode, Aider, the Cline CLI and DeepSeek Harness use the OpenAI-compatible endpoint at <code>https://api.basktre.in/v1</code>.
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
