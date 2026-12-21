import styles from "./RunLog.module.css";

type Step = {
  kind: "message" | "request" | "tool" | "fallback" | "done";
  label: string;
  title: string;
  detail: string;
  time: string;
  cost?: string;
};

/**
 * Sample Claude Code session through a BYOK workspace. Every step is a real
 * Basktre behaviour: key failover before streaming starts, streamed tool calls,
 * and no Basktre charge on BYOK traffic. Figures are illustrative.
 */
const steps: Step[] = [
  { kind: "message", label: "Prompt", title: "claude in ~/api-server", detail: "Fix the failing date parser test.", time: "0.00s" },
  { kind: "request", label: "Model", title: "claude-sonnet-4-6", detail: "Anthropic key 1 hit a rate limit (429) before streaming", time: "0.41s" },
  { kind: "fallback", label: "Key failover", title: "Key 2 took over", detail: "Same model, next key in your priority order", time: "0.63s" },
  { kind: "tool", label: "Tool call", title: "Read", detail: '{ "file_path": "src/date.ts" }', time: "1.48s" },
  { kind: "tool", label: "Tool call", title: "Bash", detail: '{ "command": "npm test -- date" }', time: "3.02s" },
  { kind: "done", label: "Done", title: "Edit streamed", detail: "1 file changed, tests pass", time: "6.87s", cost: "$0.00" }
];

export default function RunLog() {
  return (
    <figure className={`${styles.log} min-w-0`} aria-label="Example Claude Code session through Basktre">
      <figcaption className={styles.head}>
        <span>Claude Code session</span>
        <span className={styles.total}>BYOK · Basktre charge $0.00</span>
      </figcaption>
      <ol className={styles.steps}>
        {steps.map((step, i) => (
          <li key={i} className={`${styles.step} ${styles[step.kind]}`} style={{ animationDelay: `${150 + i * 130}ms` }}>
            <span className={styles.marker} aria-hidden="true" />
            <div className={styles.body}>
              <div className={styles.stepHead}>
                <span className={styles.kind}>{step.label}</span>
                <strong className={styles.title}>{step.title}</strong>
              </div>
              <p className={step.kind === "tool" ? styles.args : styles.detail}>{step.detail}</p>
            </div>
            <span className={styles.meta}>
              <span>{step.time}</span>
              {step.cost && <span className={styles.cost}>{step.cost}</span>}
            </span>
          </li>
        ))}
      </ol>
      <p className={styles.foot}>Illustrative run. Prompts and code pass through Basktre without being stored.</p>
    </figure>
  );
}
