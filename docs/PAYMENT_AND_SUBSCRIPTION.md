# Payment and Subscription

## Billing Providers
- **Web Payments:** Razorpay (orders, subscriptions, verified webhooks).
- **Android In-App Purchases:** Compliant Google Play Billing integration behind a unified `PaymentProvider` abstraction.

## Subscription Plans
| Plan | Price |
|---|---|
| Monthly | ₹99 |
| 3 Months | ₹249 |
| Yearly | ₹699 |

## Security & Reliability
- Never activate premium access from a frontend success callback alone.
- Verify Razorpay payment signatures (`HMAC-SHA256`) and webhook signatures.
- Store webhook events in `payment_webhook_events` with idempotency keys to prevent duplicate activations.
