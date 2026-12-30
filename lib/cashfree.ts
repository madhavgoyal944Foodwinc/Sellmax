import crypto from 'crypto';

// ─── Environment ────────────────────────────────────────────────────────────
const IS_PROD = process.env.CASHFREE_ENVIRONMENT === 'PRODUCTION';
const CF_BASE = IS_PROD
  ? 'https://api.cashfree.com'
  : 'https://sandbox.cashfree.com';

const CF_API_VERSION = '2023-08-01';

function cfHeaders() {
  return {
    'x-client-id':     process.env.CASHFREE_APP_ID!,
    'x-client-secret': process.env.CASHFREE_SECRET_KEY!,
    'x-api-version':   CF_API_VERSION,
    'Content-Type':    'application/json',
  };
}

async function cfFetch<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${CF_BASE}${path}`, {
    ...options,
    headers: { ...cfHeaders(), ...(options.headers as Record<string, string> ?? {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = (data as any).message ?? (data as any).error ?? `Cashfree API error ${res.status}`;
    throw new Error(msg);
  }
  return data as T;
}

// ─── Plan config (mirrors Razorpay PLAN_CONFIG exactly for drop-in replacement) ─
export const PLAN_CONFIG = {
  STARTER: {
    name: 'Starter',
    priceMonthly:            99900,  // in paise
    cashfreePlanId:          process.env.CASHFREE_PLAN_STARTER ?? '',
    creativesPerMonth:       8,
    videosPerMonth:          0,
    hasMetaAds:              false,
    hasLeadDashboard:        false,
    hasCampaignOptimisation: false,
    hasPrioritySupport:      false,
  },
  GROWTH: {
    name: 'Growth',
    priceMonthly:            299900,
    cashfreePlanId:          process.env.CASHFREE_PLAN_GROWTH ?? '',
    creativesPerMonth:       15,
    videosPerMonth:          2,
    hasMetaAds:              true,
    hasLeadDashboard:        true,
    hasCampaignOptimisation: false,
    hasPrioritySupport:      false,
  },
  PROFESSIONAL: {
    name: 'Professional',
    priceMonthly:            599900,
    cashfreePlanId:          process.env.CASHFREE_PLAN_PROFESSIONAL ?? '',
    creativesPerMonth:       30,
    videosPerMonth:          6,
    hasMetaAds:              true,
    hasLeadDashboard:        true,
    hasCampaignOptimisation: true,
    hasPrioritySupport:      true,
  },
} as const;

export type PlanKey = keyof typeof PLAN_CONFIG;

// ─── Subscription API ────────────────────────────────────────────────────────

export interface CashfreeSubscription {
  subscription_id:     string;
  subscription_status: string; // INITIALIZED | AUTHORIZED | ACTIVE | ON_HOLD | CANCELLED | COMPLETED
  auth_link:           string;
  customer_details?:   Record<string, string>;
  plan_details?:       Record<string, string>;
}

export async function createCashfreeSubscription(
  plan: PlanKey,
  customer: { id: string; email: string; phone: string; name: string },
  subscriptionId: string,
  returnUrl: string,
): Promise<CashfreeSubscription> {
  const cfg = PLAN_CONFIG[plan];

  // Cashfree constraints: customer_id max 50 chars, phone must be 10 digits
  const customerId  = customer.id.slice(0, 50);
  const phone10     = customer.phone.replace(/\D/g, '').slice(-10).padStart(10, '0');

  return cfFetch<CashfreeSubscription>('/subscriptions', {
    method: 'POST',
    body: JSON.stringify({
      subscription_id: subscriptionId,
      customer_details: {
        customer_id:    customerId,
        customer_email: customer.email,
        customer_phone: phone10,
        customer_name:  customer.name,
      },
      plan_details: {
        plan_id: cfg.cashfreePlanId,
      },
      // ₹1 auth charge (refunded) so customer's UPI mandate gets activated
      auth_amount: 1,
      subscription_meta: {
        return_url: returnUrl,
      },
      subscription_note: `GrowthMark ${cfg.name} Plan`,
    }),
  });
}

export async function getCashfreeSubscription(subscriptionId: string): Promise<CashfreeSubscription> {
  return cfFetch<CashfreeSubscription>(`/subscriptions/${subscriptionId}`);
}

export async function cancelCashfreeSubscription(subscriptionId: string): Promise<void> {
  await cfFetch(`/subscriptions/${subscriptionId}/cancel`, {
    method: 'POST',
    body:   '{}',
  });
}

// ─── Webhook verification ────────────────────────────────────────────────────
// Cashfree signs webhooks with HMAC-SHA256(timestamp + rawBody, clientSecret) → base64

export function verifyCashfreeWebhookSignature(
  rawBody:   string,
  timestamp: string,
  signature: string,
): boolean {
  try {
    const secret   = process.env.CASHFREE_SECRET_KEY!;
    const signed   = timestamp + rawBody;
    const expected = crypto.createHmac('sha256', secret).update(signed).digest('base64');
    // Use timingSafeEqual to prevent timing attacks
    const expBuf = Buffer.from(expected);
    const sigBuf = Buffer.from(signature);
    if (expBuf.length !== sigBuf.length) return false;
    return crypto.timingSafeEqual(expBuf, sigBuf);
  } catch {
    return false;
  }
}

export function formatPaise(paise: number): string {
  const rupees = paise / 100;
  return `₹${rupees.toLocaleString('en-IN')}`;
}

// ─── One-time Payment Gateway (for e-commerce orders) ───────────────────────

export const CF_PG_CHECKOUT_URL = IS_PROD
  ? 'https://payments.cashfree.com/pg/view/session'
  : 'https://sandbox.cashfree.com/pg/view/session';

export interface CashfreeOrderSession {
  cf_order_id:        string;
  order_id:           string;
  payment_session_id: string;
  order_status:       string;
}

export async function createCashfreeOrder(params: {
  orderId:      string;
  amountRupees: number;   // rupees (not paise)
  customer: {
    id:    string;
    name:  string;
    phone: string;
    email: string;
  };
  returnUrl:  string;
  notifyUrl:  string;
  note?:      string;
}): Promise<CashfreeOrderSession> {
  const phone10 = params.customer.phone.replace(/\D/g, '').slice(-10).padStart(10, '0');
  return cfFetch<CashfreeOrderSession>('/pg/orders', {
    method: 'POST',
    body: JSON.stringify({
      order_id:       params.orderId,
      order_amount:   params.amountRupees,
      order_currency: 'INR',
      order_note:     params.note ?? 'Order payment',
      customer_details: {
        customer_id:    params.customer.id.slice(0, 50),
        customer_name:  params.customer.name,
        customer_email: params.customer.email || `${phone10}@noemail.in`,
        customer_phone: phone10,
      },
      order_meta: {
        return_url: params.returnUrl,
        notify_url: params.notifyUrl,
      },
    }),
  });
}
