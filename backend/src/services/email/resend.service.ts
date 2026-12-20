import { env } from '../../config/env';
import { AppError } from '../../utils/errors';

export async function sendPasswordResetEmail(params: {
  to: string;
  fullName: string;
  resetUrl: string;
  resetToken: string;
}): Promise<void> {
  if (env.NODE_ENV === 'test' || (env.NODE_ENV !== 'production' && params.to.endsWith('@bhaktiapp.local'))) {
    return;
  }

  if (!env.RESEND_API_KEY) {
    throw new AppError(503, 'Email service (RESEND_API_KEY) is not configured', 'EMAIL_NOT_CONFIGURED');
  }

  const safeName = params.fullName || 'Devotee';
  const html = `
    <div style="font-family: Inter, Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #FFF9EF; border: 1px solid #E5D8C5; border-radius: 12px; padding: 28px; color: #30251F;">
      <div style="text-align: center; font-size: 26px; color: #E58A24; margin-bottom: 6px;">ॐ</div>
      <h2 style="margin: 0 0 12px 0; color: #722C32; text-align: center;">DivyaGranth Password Reset</h2>
      <p style="font-size: 15px; line-height: 1.6;">Namaste ${safeName},</p>
      <p style="font-size: 15px; line-height: 1.6;">
        We received a request to reset your DivyaGranth account password. Click the button below to set a new password (valid for 30 minutes):
      </p>
      <div style="text-align: center; margin: 22px 0;">
        <a href="${params.resetUrl}" style="display: inline-block; background: #E58A24; color: #FFFFFF; text-decoration: none; font-weight: 700; padding: 12px 24px; border-radius: 8px;">
          Reset Password
        </a>
      </div>
      <p style="font-size: 13px; color: #6B5B51; line-height: 1.5;">
        Or paste this reset token in the Reset Password form:<br />
        <code style="display: inline-block; margin-top: 6px; padding: 6px 10px; background: #FFFFFF; border: 1px solid #E5D8C5; border-radius: 6px; word-break: break-all;">${params.resetToken}</code>
      </p>
      <p style="font-size: 12px; color: #8C7A6E; margin-top: 18px;">
        If you did not request a password reset, you can safely ignore this email.
      </p>
    </div>
  `;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: env.EMAIL_FROM,
      to: [params.to],
      subject: 'Reset your DivyaGranth password',
      html,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new AppError(502, `Failed to send reset email (${res.status}): ${errText}`, 'EMAIL_SEND_FAILED');
  }
}
