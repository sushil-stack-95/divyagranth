import React, { useEffect, useState } from 'react';
import {
  getWebToken,
  SubscriptionPlanItem,
  SubscriptionStatusInfo,
  webApi,
} from '../api';

declare global {
  interface Window {
    Razorpay?: new (options: {
      key: string;
      amount: number;
      currency: string;
      name: string;
      description: string;
      order_id: string;
      handler: (response: {
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
      }) => void;
      theme?: { color?: string };
    }) => { open: () => void };
  }
}

export function PremiumPlans({
  userEmail,
  onRequireAuth,
  onUpgraded,
}: {
  userEmail?: string;
  onRequireAuth: () => void;
  onUpgraded: () => void;
}) {
  const [plans, setPlans] = useState<SubscriptionPlanItem[]>([]);
  const [status, setStatus] = useState<SubscriptionStatusInfo | null>(null);
  const [loadingCode, setLoadingCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    webApi.getPlans().then(setPlans).catch(() => {});
    if (getWebToken()) {
      webApi.getSubscriptionStatus().then(setStatus).catch(() => {});
    }
  }, [userEmail]);

  async function handleUpgrade(plan: SubscriptionPlanItem) {
    if (!getWebToken()) {
      onRequireAuth();
      return;
    }
    setError(null);
    setSuccessMsg(null);
    setLoadingCode(plan.code);
    try {
      const order = await webApi.createPaymentOrder(plan.code);
      if (!window.Razorpay) {
        throw new Error('Razorpay Checkout script not loaded');
      }
      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amountInr * 100,
        currency: order.currency,
        name: 'Daily Devotional Companion',
        description: `${plan.name} Premium Subscription`,
        order_id: order.providerOrderId,
        theme: { color: '#E58A24' },
        handler: async (resp) => {
          try {
            await webApi.verifyRazorpayPayment({
              planCode: plan.code,
              razorpayOrderId: resp.razorpay_order_id,
              razorpayPaymentId: resp.razorpay_payment_id,
              razorpaySignature: resp.razorpay_signature,
            });
            const updated = await webApi.getSubscriptionStatus();
            setStatus(updated);
            setSuccessMsg(`Premium (${plan.name}) activated!`);
            onUpgraded();
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Payment verification failed');
          }
        },
      });
      rzp.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start checkout');
    } finally {
      setLoadingCode(null);
    }
  }

  return (
    <>
      <h1 style={{ marginTop: 0 }}>Bhakti Premium Plans</h1>
      {error && <div className="error">{error}</div>}
      {successMsg && (
        <div
          style={{
            background: '#dcfce7',
            color: '#166534',
            padding: '10px 14px',
            borderRadius: 8,
            marginBottom: 14,
          }}
        >
          {successMsg}
        </div>
      )}

      {status?.isPremium && status.subscription && (
        <div className="card" style={{ borderColor: 'var(--gold)', borderWidth: 2 }}>
          <strong style={{ color: 'var(--maroon)' }}>
            Active Plan: {status.subscription.planName} ({status.subscription.planCode})
          </strong>
          {status.subscription.currentPeriodEnd && (
            <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>
              Valid until: {new Date(status.subscription.currentPeriodEnd).toLocaleDateString()}
            </div>
          )}
        </div>
      )}

      <div className="grid">
        {plans.map((p) => (
          <div className="card" key={p.id}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--saffron)' }}>{p.code}</div>
            <h2 style={{ margin: '6px 0', color: 'var(--maroon)' }}>
              {p.name} — ₹{p.priceInr}
            </h2>
            <ul style={{ paddingLeft: 18, fontSize: 13, color: 'var(--muted)', lineHeight: 1.7 }}>
              <li>{p.explanationAllowance} AI Explanations / month</li>
              <li>{p.imageAllowance} AI Quote Images / month</li>
              <li>All Premium Granths & Audio</li>
              <li>Ad-Free & Full Learning Tracker</li>
            </ul>
            <button
              className="btn"
              style={{ width: '100%', marginTop: 8 }}
              disabled={loadingCode === p.code}
              onClick={() => handleUpgrade(p)}
            >
              {loadingCode === p.code ? 'Starting Checkout...' : `Subscribe ₹${p.priceInr}`}
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
