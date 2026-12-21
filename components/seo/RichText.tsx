import { Fragment } from "react";

/** Renders `backtick` spans in plain data strings as inline code. */
export function RichText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("`") && part.endsWith("`") && part.length > 1 ? (
          <code key={i}>{part.slice(1, -1)}</code>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        )
      )}
    </>
  );
}

/** Strips backticks for plain-text contexts such as JSON-LD and llms.txt. */
export function plain(text: string): string {
  return text.replace(/`/g, "");
}
