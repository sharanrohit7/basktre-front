/**
 * Cashfree Payment Gateway checkout (JS SDK v3), loaded from Cashfree's CDN
 * on demand. Client-only: call these from event handlers, never during render
 * or on the server.
 *
 * If a Content-Security-Policy is ever added (next.config.mjs, vercel.json or
 * middleware), it must allow `https://sdk.cashfree.com` in script-src, and
 * Cashfree's checkout hosts in connect-src / frame-src / form-action.
 */

export const CASHFREE_SDK_URL = "https://sdk.cashfree.com/js/v3/cashfree.js";

export type CashfreeMode = "sandbox" | "production";

export interface CashfreeCheckoutOptions {
  paymentSessionId: string;
  /** "_self" navigates this tab to Cashfree; it returns to the order's return_url. */
  redirectTarget?: "_self" | "_blank" | "_top" | "_modal" | HTMLElement;
}

export interface CashfreeCheckoutResult {
  error?: { message?: string; code?: string; type?: string };
  redirect?: boolean;
  paymentDetails?: unknown;
}

export interface CashfreeInstance {
  checkout(options: CashfreeCheckoutOptions): Promise<CashfreeCheckoutResult>;
}

type CashfreeFactory = (config: { mode: CashfreeMode }) => CashfreeInstance;

declare global {
  interface Window {
    Cashfree?: CashfreeFactory;
  }
}

let sdkPromise: Promise<CashfreeFactory> | null = null;

/** Injects the SDK script once; later calls share the same promise. */
export function loadCashfree(): Promise<CashfreeFactory> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Cashfree checkout is only available in the browser."));
  }
  if (window.Cashfree) return Promise.resolve(window.Cashfree);
  if (sdkPromise) return sdkPromise;

  sdkPromise = new Promise<CashfreeFactory>((resolve, reject) => {
    const fail = (script?: HTMLScriptElement) => {
      script?.remove();
      sdkPromise = null; // allow a retry after a network failure
      reject(new Error("Could not load the payment page. Check your connection and try again."));
    };

    const existing = document.querySelector<HTMLScriptElement>(`script[src="${CASHFREE_SDK_URL}"]`);
    const script = existing ?? document.createElement("script");

    script.addEventListener("load", () => {
      if (window.Cashfree) resolve(window.Cashfree);
      else fail(script);
    });
    script.addEventListener("error", () => fail(script));

    if (!existing) {
      script.src = CASHFREE_SDK_URL;
      script.async = true;
      document.head.appendChild(script);
    }
  });

  return sdkPromise;
}

/**
 * Opens Cashfree checkout for a payment session in this tab. On success the
 * browser leaves the app; the promise only settles if checkout could not
 * start, in which case it rejects with a readable message.
 */
export async function openCashfreeCheckout(paymentSessionId: string, mode: CashfreeMode): Promise<void> {
  const factory = await loadCashfree();
  const cashfree = factory({ mode });
  const result = await cashfree.checkout({ paymentSessionId, redirectTarget: "_self" });
  if (result?.error) {
    throw new Error(result.error.message || "Could not open the payment page. Please try again.");
  }
}
