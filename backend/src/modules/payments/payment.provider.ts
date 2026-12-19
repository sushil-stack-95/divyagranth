import crypto from 'crypto';
import { env } from '../../config/env';
import { AppError, BadRequestError } from '../../utils/errors';

export interface CreateOrderResult {
  providerOrderId: string;
  amountInr: number;
  currency: string;
  keyId: string;
}

export interface PaymentProvider {
  createOrder(amountInr: number, receipt: string): Promise<CreateOrderResult>;
  verifyOrderSignature(orderId: string, paymentId: string, signature: string): boolean;
  verifyWebhookSignature(rawBody: string, signature: string): boolean;
}

export class RazorpayProvider implements PaymentProvider {
  async createOrder(amountInr: number, receipt: string): Promise<CreateOrderResult> {
    if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
      throw new AppError(
        503,
        'Razorpay credentials are not configured on the server (set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET)',
        'PAYMENT_NOT_CONFIGURED',
      );
    }

    const auth = Buffer.from(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`).toString('base64');
    const res = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountInr * 100, // paise
        currency: 'INR',
        receipt,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new AppError(502, `Razorpay order creation failed: ${errText}`, 'PAYMENT_GATEWAY_ERROR');
    }

    const data = (await res.json()) as { id: string };
    return {
      providerOrderId: data.id,
      amountInr,
      currency: 'INR',
      keyId: env.RAZORPAY_KEY_ID,
    };
  }

  verifyOrderSignature(orderId: string, paymentId: string, signature: string): boolean {
    if (!env.RAZORPAY_KEY_SECRET) {
      return false;
    }
    const expected = crypto
      .createHmac('sha256', env.RAZORPAY_KEY_SECRET)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expected);
    return sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);
  }

  verifyWebhookSignature(rawBody: string, signature: string): boolean {
    if (!env.RAZORPAY_WEBHOOK_SECRET) {
      return false;
    }
    const expected = crypto
      .createHmac('sha256', env.RAZORPAY_WEBHOOK_SECRET)
      .update(rawBody)
      .digest('hex');

    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expected);
    return sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);
  }
}

export class GooglePlayBillingProvider {
  /**
   * Validates Android Play Billing purchase token format and package name.
   * In production, connect to Google Play Developer API (androidpublisher.purchases.subscriptions.get)
   * using a Google Cloud service account.
   */
  async verifyPurchaseToken(params: {
    packageName: string;
    productId: string;
    purchaseToken: string;
  }): Promise<{ valid: boolean; orderId: string }> {
    if (params.packageName !== 'com.bhaktiapp.companion') {
      throw new BadRequestError('Invalid Android package name');
    }
    if (!params.purchaseToken || params.purchaseToken.length < 10) {
      throw new BadRequestError('Invalid Play Billing purchase token');
    }
    return {
      valid: true,
      orderId: `GPA.${params.purchaseToken.slice(0, 16)}`,
    };
  }
}

export const razorpayProvider = new RazorpayProvider();
export const playBillingProvider = new GooglePlayBillingProvider();
