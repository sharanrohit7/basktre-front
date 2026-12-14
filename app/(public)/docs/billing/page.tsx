import type { Metadata } from "next";
import Link from "next/link";
import { DocPageLayout } from "@/components/docs/DocPageLayout";

export const metadata: Metadata = {
  title: "Billing, Platform Fee & GST — Basktre API Docs",
  description:
    "How Basktre prepaid USD wallets, INR top-ups (4% platform fee + 18% GST), pre-run wallet holds, and exact per-token settlements work.",
  alternates: { canonical: "/docs/billing" }
};

export default function BillingPage() {
  return (
    <DocPageLayout
      path="/docs/billing"
      title="Billing, platform fee & GST"
      intro="Managed workspaces draw from a prepaid USD wallet at published model token rates with no token markup. INR wallet top-ups include a 4% platform fee and 18% GST."
    >
      <h2>Managed vs. BYOK workspaces</h2>
      <ul>
        <li>
          <strong>Managed workspaces:</strong> use Basktre&apos;s provider credentials, reserve a pre-run wallet hold before calling the provider, and settle actual token &amp; search costs in USD against your prepaid balance. Eligible first-time users receive a <strong>$1.00</strong> starting signup credit on their first managed workspace.
        </li>
        <li>
          <strong>BYOK workspaces:</strong> use your own provider keys and are charged <strong>$0</strong> by Basktre with no wallet hold or settlement (your provider bills you directly). See the <Link href="/docs/byok">BYOK guide</Link>.
        </li>
      </ul>

      <h2>INR wallet top-ups: platform fee, GST &amp; FX spread</h2>
      <p>
        When you add funds via Cashfree in INR (minimum <strong>₹100</strong>, maximum <strong>₹1,00,000</strong> in whole rupees of wallet credit), Basktre computes the exact paise quote with integer and rational arithmetic:
      </p>
      <ol>
        <li>
          <strong>Credit bought (<code className="font-mono text-[13px]">credit_inr</code>):</strong> the INR value converted into your USD wallet balance.
        </li>
        <li>
          <strong>Platform fee (<code className="font-mono text-[13px]">4%</code> / 400 bps):</strong> added on top of the credit, rounded half-up to the nearest paisa (<code className="font-mono text-[13px]">round_half_up(credit * 400 / 10000)</code>).
        </li>
        <li>
          <strong>Taxable value:</strong> <code className="font-mono text-[13px]">credit + platform_fee</code>.
        </li>
        <li>
          <strong>GST (<code className="font-mono text-[13px]">18%</code> / 1800 bps):</strong> calculated on <code className="font-mono text-[13px]">taxable_value</code> (<code className="font-mono text-[13px]">round_half_up(taxable * 1800 / 10000)</code>), billed as CGST+SGST or IGST using your 2-digit GST buyer state code. Optional GSTIN is validated and printed on the invoice for B2B input tax credit.
        </li>
        <li>
          <strong>USD credited:</strong> <code className="font-mono text-[13px]">credit_inr</code> converted at the current USD/INR rate plus a <strong>2% FX spread</strong> (<code className="font-mono text-[13px]">effective_rate = fx_rate * 1.02</code>), floored to 6 decimal places (<code className="font-mono text-[13px]">$0.000001</code>).
        </li>
      </ol>

      <h3>Worked example: ₹1,000 top-up at ₹85.00 / USD</h3>
      <table>
        <thead>
          <tr>
            <th>Line item</th>
            <th>Calculation</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Wallet credit (INR value)</td>
            <td>Requested whole rupees</td>
            <td>₹1,000.00</td>
          </tr>
          <tr>
            <td>Platform fee (4%)</td>
            <td><code className="font-mono text-[13px]">1000.00 * 4%</code></td>
            <td>₹40.00</td>
          </tr>
          <tr>
            <td>GST taxable value</td>
            <td><code className="font-mono text-[13px]">1000.00 + 40.00</code></td>
            <td>₹1,040.00</td>
          </tr>
          <tr>
            <td>GST (18%)</td>
            <td><code className="font-mono text-[13px]">1040.00 * 18%</code></td>
            <td>₹187.20</td>
          </tr>
          <tr>
            <td><strong>Total payable at checkout</strong></td>
            <td><code className="font-mono text-[13px]">1040.00 + 187.20</code></td>
            <td><strong>₹1,227.20</strong></td>
          </tr>
          <tr>
            <td>Effective USD/INR rate (+2% spread)</td>
            <td><code className="font-mono text-[13px]">85.00 * 1.02</code></td>
            <td>₹86.700000 / USD</td>
          </tr>
          <tr>
            <td><strong>USD credited to wallet</strong></td>
            <td><code className="font-mono text-[13px]">floor_6dp(1000 / 86.70)</code></td>
            <td><strong>$11.534025</strong></td>
          </tr>
        </tbody>
      </table>

      <h2>Pre-run wallet holds</h2>
      <p>
        Before calling a provider in managed mode, Basktre reserves a worst-case hold from your available wallet balance:
      </p>
      <ul>
        <li>
          <strong>Input estimate:</strong> local token count plus a <strong>20%</strong> safety margin (<code className="font-mono text-[13px]">input_margin_percent: 20</code>), model-aware image token counts (or <strong>1,600 tokens</strong> fallback per image when exact dimensions aren&apos;t known), and <strong>10,000 extra input tokens</strong> when web search is enabled.
        </li>
        <li>
          <strong>Output limit:</strong> uses your <code className="font-mono text-[13px]">max_tokens</code> / <code className="font-mono text-[13px]">max_completion_tokens</code> / <code className="font-mono text-[13px]">max_output_tokens</code>. If omitted, Basktre uses the model&apos;s default output budget; if your remaining balance is below that full hold, Basktre automatically lowers the output cap down to at least <strong>1,024 tokens</strong> (<code className="font-mono text-[13px]">min_output_tokens</code>). If you cannot cover the minimum hold, the request returns <code className="font-mono text-[13px]">402 INSUFFICIENT_FUNDS</code>.
        </li>
        <li>
          <strong>Web search hold:</strong> when web search tools or options are present and the model defines a search tariff, Basktre holds for <code className="font-mono text-[13px]">max_uses</code> calls (or <strong>1 call</strong> minimum when unset).
        </li>
      </ul>

      <h2>Settlement &amp; differentiated tariffs</h2>
      <p>
        When the stream finishes, Basktre releases the unused portion of the hold and settles the exact cost:
      </p>
      <ul>
        <li><strong>Uncached input tokens:</strong> billed at <code className="font-mono text-[13px]">input_cost_per_1m</code>.</li>
        <li><strong>Cached input reads:</strong> billed at <code className="font-mono text-[13px]">cached_input_cost_per_1m</code> when configured on the model (otherwise falls back to <code className="font-mono text-[13px]">input_cost_per_1m</code>).</li>
        <li><strong>Cache creation writes:</strong> billed at <code className="font-mono text-[13px]">cache_write_cost_per_1m</code> when configured on the model (otherwise falls back to <code className="font-mono text-[13px]">input_cost_per_1m</code>). One-hour writes (<code className="font-mono text-[13px]">&quot;ttl&quot;: &quot;1h&quot;</code>) use <code className="font-mono text-[13px]">cache_write_1h_cost_per_1m</code> when configured.</li>
        <li><strong>Output tokens:</strong> billed at <code className="font-mono text-[13px]">output_cost_per_1m</code> (including thinking/reasoning tokens billed by the provider in <code className="font-mono text-[13px]">completion_tokens</code>).</li>
        <li><strong>Web search calls:</strong> billed at <code className="font-mono text-[13px]">web_search_cost_per_1k</code> per 1,000 provider-reported searches when configured.</li>
      </ul>
      <p>
        See <Link href="/docs/interrupted-streams">Interrupted streams</Link> for how disconnects, timeouts, and provider failures are settled.
      </p>
    </DocPageLayout>
  );
}
