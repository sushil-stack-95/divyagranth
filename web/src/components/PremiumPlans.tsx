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

const OFFER_META: Record<
  string,
  { originalPrice: number; badge: string; savingsText: string }
> = {
  MONTHLY: { originalPrice: 149, badge: 'WELCOME OFFER • 34% OFF', savingsText: 'Save ₹50' },
  QUARTERLY: { originalPrice: 399, badge: 'MOST POPULAR • 38% OFF', savingsText: 'Save ₹150' },
  YEARLY: { originalPrice: 999, badge: 'BEST VALUE • 30% OFF', savingsText: 'Save ₹300' },
  UNLIMITED_MONTHLY: { originalPrice: 499, badge: 'NO LIMIT • UNLIMITED CREDITS', savingsText: 'Save ₹200' },
};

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

      {!status?.isPremium && (
        <div
          className="card"
          style={{
            background: 'linear-gradient(135deg, #FFF3DF 0%, #FFE4B8 100%)',
            borderColor: 'var(--saffron)',
            borderWidth: 2,
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--saffron)' }}>
            🎉 FIRST-TIME USER WELCOME OFFER
          </div>
          <h3 style={{ margin: '6px 0 4px 0', color: 'var(--maroon)' }}>
            Special Launch Pricing + 5 Free AI Credits on Sign-Up!
          </h3>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--dark-brown)' }}>
            Unlock all 18-chapter Granths, Ad-Free Satsang audio, and 100 monthly AI Shloka Explanations at introductory prices.
          </p>
        </div>
      )}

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
        {plans.map((p) => {
          const meta = OFFER_META[p.code];
          return (
            <div
              className="card"
              key={p.id}
              style={
                p.code === 'UNLIMITED_MONTHLY' || p.code === 'YEARLY'
                  ? { borderColor: 'var(--saffron)', borderWidth: 2 }
                  : undefined
              }
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--saffron)' }}>{p.code}</span>
                {meta && (
                  <span className="badge" style={{ background: '#FEF3C7', color: '#92400E' }}>
                    {meta.badge}
                  </span>
                )}
              </div>
              <h2 style={{ margin: '8px 0 4px 0', color: 'var(--maroon)' }}>
                {p.name} —{' '}
                {meta && (
                  <span
                    style={{
                      textDecoration: 'line-through',
                      color: 'var(--muted)',
                      fontSize: 16,
                      marginRight: 6,
                    }}
                  >
                    ₹{meta.originalPrice}
                  </span>
                )}
                ₹{p.priceInr}
              </h2>
              {meta && (
                <div style={{ fontSize: 12, fontWeight: 700, color: '#166534', marginBottom: 6 }}>
                  {meta.savingsText} with Welcome Offer
                </div>
              )}
              <ul style={{ paddingLeft: 18, fontSize: 13, color: 'var(--muted)', lineHeight: 1.7 }}>
                <li>
                  {p.explanationAllowance >= 99999
                    ? 'Unlimited AI Explanations, Jyotish Q&A & Reports'
                    : `${p.explanationAllowance} AI Explanations / month`}
                </li>
                <li>
                  {p.imageAllowance >= 99999
                    ? 'Unlimited AI Quote Images / month'
                    : `${p.imageAllowance} AI Quote Images / month`}
                </li>
                <li>All Premium Granths & Audio</li>
                <li>Ad-Free & Full Learning Tracker</li>
              </ul>
              <button
                className="btn"
                style={{ width: '100%', marginTop: 8 }}
                disabled={loadingCode === p.code}
                onClick={() => handleUpgrade(p)}
              >
                {loadingCode === p.code ? 'Starting Checkout...' : `Claim Offer ₹${p.priceInr}`}
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}
