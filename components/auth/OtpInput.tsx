"use client";

import { useEffect, useImperativeHandle, useRef, forwardRef } from "react";

export const OTP_LENGTH = 6;

export interface OtpInputHandle {
  focusFirst: () => void;
}

interface OtpInputProps {
  value: string;
  onChange: (next: string) => void;
  onComplete?: (code: string) => void;
  disabled?: boolean;
  hasError?: boolean;
  autoFocus?: boolean;
}

const OtpInput = forwardRef<OtpInputHandle, OtpInputProps>(function OtpInput(
  { value, onChange, onComplete, disabled = false, hasError = false, autoFocus = false },
  ref
) {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length: OTP_LENGTH }, (_, i) => value[i] ?? "");

  useImperativeHandle(ref, () => ({
    focusFirst: () => {
      inputRefs.current[0]?.focus();
    }
  }));

  useEffect(() => {
    if (autoFocus && !disabled) {
      inputRefs.current[0]?.focus();
    }
  }, [autoFocus, disabled]);

  function commit(next: string, focusIndex?: number) {
    const clean = next.replace(/\D/g, "").slice(0, OTP_LENGTH);
    onChange(clean);
    if (typeof focusIndex === "number") {
      const clamped = Math.max(0, Math.min(OTP_LENGTH - 1, focusIndex));
      inputRefs.current[clamped]?.focus();
    }
    if (clean.length === OTP_LENGTH) {
      onComplete?.(clean);
    }
  }

  function handleChange(index: number, raw: string) {
    const onlyDigits = raw.replace(/\D/g, "");
    if (!onlyDigits) {
      const nextChars = digits.slice();
      nextChars[index] = "";
      onChange(nextChars.join(""));
      return;
    }

    // Handle autofill or multi-character paste into any box.
    if (onlyDigits.length > 1) {
      commit(onlyDigits, Math.min(onlyDigits.length, OTP_LENGTH) - 1);
      return;
    }

    const nextChars = digits.slice();
    nextChars[index] = onlyDigits;
    // Compact from left to right only if earlier boxes are empty when typing ahead.
    const nextValue = nextChars.join("");
    commit(nextValue, index < OTP_LENGTH - 1 ? index + 1 : index);
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace") {
      if (digits[index]) {
        e.preventDefault();
        const nextChars = digits.slice();
        nextChars[index] = "";
        onChange(nextChars.join(""));
      } else if (index > 0) {
        e.preventDefault();
        const nextChars = digits.slice();
        nextChars[index - 1] = "";
        onChange(nextChars.join(""));
        inputRefs.current[index - 1]?.focus();
      }
      return;
    }
    if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    if (!pasted) return;
    commit(pasted, Math.min(pasted.length, OTP_LENGTH) - 1);
  }

  return (
    <div className="grid grid-cols-6 gap-2" role="group" aria-label="6-digit verification code">
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            inputRefs.current[index] = el;
          }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={OTP_LENGTH}
          autoComplete={index === 0 ? "one-time-code" : "off"}
          aria-label={`Digit ${index + 1} of ${OTP_LENGTH}`}
          value={digit}
          disabled={disabled}
          onChange={(e) => handleChange(index, e.target.value)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.currentTarget.select()}
          className={`h-12 w-full rounded-[var(--radius-md)] border text-center font-mono text-[20px] font-semibold tabular-nums outline-none transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
            hasError
              ? "border-[var(--danger)] bg-[var(--danger-light)] text-[var(--danger)] focus:border-[var(--danger)]"
              : "border-[var(--border)] bg-[var(--bg)] text-[var(--text)] hover:border-[var(--border-dark)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-light)]"
          }`}
        />
      ))}
    </div>
  );
});

export default OtpInput;
