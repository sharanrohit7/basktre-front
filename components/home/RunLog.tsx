import styles from "./RunLog.module.css";

type Step = {
  kind: "message" | "request" | "tool" | "fallback" | "done";
  title: string;
  detail: string;
  time: string;
  cost?: string;
};

/**
 * Sample agent run. Every request in it is a real Basktre feature:
 * parallel tool calls, workspace fallbacks (used when a model fails before it
 * starts answering) and per-request cost. The figures are illustrative.
 */
const steps: Step[] = [
  { kind: "message", title: "User message", detail: "Find a flight to Lisbon on Friday and check the weather there.", time: "0.00s" },
  { kind: "request", title: "gpt-4.1-mini", detail: "Returned 2 tool calls in parallel", time: "0.84s", cost: "$0.0004" },
  { kind: "tool", title: "search_flights", detail: '{ "to": "LIS", "date": "2026-12-11" }', time: "1.31s" },
  { kind: "tool", title: "get_weather", detail: '{ "city": "Lisbon", "date": "2026-12-11" }', time: "1.31s" },
  { kind: "fallback", title: "claude-haiku-4-5 answered", detail: "gpt-4.1-mini failed before answering, so your fallback took over", time: "2.10s" },
  { kind: "done", title: "Answer streamed", detail: "3 flights found, 17°C and sunny", time: "3.62s", cost: "$0.0019" }
];

const kindLabel: Record<Step["kind"], string> = {
  message: "Message",
  request: "Model",
  tool: "Tool call",
  fallback: "Fallback",
  done: "Done"
};

export default function RunLog() {
  return (
    <figure className={styles.log} aria-label="Example agent run through Basktre">
      <figcaption className={styles.head}>
        <span>Agent run</span>
        <span className={styles.total}>Total $0.0023</span>
      </figcaption>
      <ol className={styles.steps}>
        {steps.map((step, i) => (
          <li key={i} className={`${styles.step} ${styles[step.kind]}`} style={{ animationDelay: `${150 + i * 130}ms` }}>
            <span className={styles.marker} aria-hidden="true" />
            <div className={styles.body}>
              <div className={styles.stepHead}>
                <span className={styles.kind}>{kindLabel[step.kind]}</span>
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
      <p className={styles.foot}>Sample run. Prompts and responses pass through Basktre without being stored.</p>
    </figure>
  );
}
