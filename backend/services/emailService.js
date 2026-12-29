import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

/**
 * Configure Nodemailer SMTP Transporter
 * Supports Gmail App Passwords, Custom SMTP providers (SendGrid, Mailgun, Brevo, AWS SES, etc.)
 */
let cachedTransporter = null;
let lastHost = null;
let lastPort = null;
let lastSecure = null;
let lastUser = null;
let lastPass = null;

function getTransporter() {
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  const user = (process.env.EMAIL_USER || process.env.SMTP_USER || '').trim();
  const pass = (process.env.EMAIL_PASS || process.env.SMTP_PASS || '').replace(/\s+/g, '');

  // Return cached transporter if credentials haven't changed
  if (
    cachedTransporter &&
    lastHost === host &&
    lastPort === port &&
    lastSecure === secure &&
    lastUser === user &&
    lastPass === pass
  ) {
    return cachedTransporter;
  }

  cachedTransporter = null;
  lastHost = host;
  lastPort = port;
  lastSecure = secure;
  lastUser = user;
  lastPass = pass;

  if (!user || !pass) {
    const error = new Error('Email delivery is not configured. Set EMAIL_USER and EMAIL_PASS in backend/.env.');
    error.statusCode = 503;
    throw error;
  }

  cachedTransporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user,
      pass
    }
  });
  return cachedTransporter;
}

/**
 * Generate rich, branded HTML template for Oxro OTP verification
 */
function generateOtpHtmlTemplate({ otp, maskedEmail, expiryMinutes, purpose }) {
  const isLogin = purpose === 'login';
  const heading = isLogin ? 'Sign in to OXRO' : 'Verify Your Email';
  const actionText = isLogin ? 'sign in to your OXRO account' : 'complete your signup';
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your Oxro Verification Code</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      background-color: #f8fafc;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #1e293b;
      -webkit-font-smoothing: antialiased;
    }
    .wrapper {
      width: 100%;
      background-color: #f8fafc;
      padding: 32px 12px;
    }
    .container {
      max-width: 540px;
      margin: 0 auto;
      background: #ffffff;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.03);
      border: 1px solid #f1f5f9;
    }
    .header {
      background: linear-gradient(135deg, #f97316 0%, #ea580c 50%, #dc2626 100%);
      padding: 32px 24px;
      text-align: center;
      color: #ffffff;
    }
    .logo-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: rgba(255, 255, 255, 0.2);
      backdrop-filter: blur(8px);
      padding: 8px 16px;
      border-radius: 9999px;
      font-weight: 900;
      font-size: 20px;
      letter-spacing: -0.5px;
      margin-bottom: 12px;
      border: 1px solid rgba(255, 255, 255, 0.3);
    }
    .header h1 {
      margin: 0;
      font-size: 24px;
      font-weight: 800;
      letter-spacing: -0.5px;
    }
    .header p {
      margin: 8px 0 0;
      font-size: 14px;
      opacity: 0.9;
    }
    .content {
      padding: 36px 32px;
    }
    .greeting {
      font-size: 16px;
      font-weight: 600;
      margin-bottom: 8px;
    }
    .intro-text {
      font-size: 14px;
      color: #64748b;
      line-height: 1.6;
      margin-bottom: 24px;
    }
    .otp-card {
      background: linear-gradient(180deg, #fff7ed 0%, #ffedd5 100%);
      border: 2px dashed #fb923c;
      border-radius: 16px;
      padding: 24px;
      text-align: center;
      margin: 24px 0;
    }
    .otp-label {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      color: #c2410c;
      margin-bottom: 8px;
    }
    .otp-code {
      font-family: 'Courier New', Courier, monospace;
      font-size: 38px;
      font-weight: 900;
      letter-spacing: 10px;
      color: #ea580c;
      margin: 0;
      padding-left: 10px;
    }
    .otp-expiry {
      margin-top: 10px;
      font-size: 12px;
      color: #9a3412;
      font-weight: 600;
    }
    .security-notice {
      background-color: #f8fafc;
      border-left: 4px solid #f97316;
      padding: 14px 16px;
      border-radius: 0 8px 8px 0;
      margin: 24px 0;
      font-size: 13px;
      color: #475569;
      line-height: 1.5;
    }
    .footer {
      background-color: #f8fafc;
      padding: 24px 32px;
      text-align: center;
      border-top: 1px solid #f1f5f9;
      font-size: 12px;
      color: #94a3b8;
    }
    .footer a {
      color: #f97316;
      text-decoration: none;
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="container">
      <div class="header">
        <div class="logo-badge">oxro 🍕</div>
        <h1>${heading}</h1>
        <p>Delicious food from Bengaluru's top restaurants awaits you</p>
      </div>

      <div class="content">
        <div class="greeting">Hello Food Lover! 👋</div>
        <p class="intro-text">
          Thank you for choosing <strong>OXRO</strong>. To ${actionText} for <strong>${maskedEmail}</strong>, please use the 6-digit verification code below:
        </p>

        <div class="otp-card">
          <div class="otp-label">One-Time Verification Code</div>
          <div class="otp-code">${otp}</div>
          <div class="otp-expiry">⏳ Valid for ${expiryMinutes} minutes only</div>
        </div>

        <div class="security-notice">
          <strong>🔒 Security Reminder:</strong><br>
          Never share this code with anyone. Oxro support staff will never ask for your verification code or password.
        </div>

        <p style="font-size: 13px; color: #64748b; margin-top: 20px;">
          If you did not request this code, please ignore this email and do not share it with anyone.
        </p>
      </div>

      <div class="footer">
        <p style="margin: 0 0 6px;">&copy; ${new Date().getFullYear()} Oxro Technologies Inc. All rights reserved.</p>
        <p style="margin: 0;">Indiranagar, Bengaluru, Karnataka 560038 &bull; <a href="${process.env.CLIENT_URL || 'https://oxro.com'}">oxrofood.com</a></p>
      </div>
    </div>
  </div>
</body>
</html>
`;
}

/**
 * Send OTP Email using Nodemailer
 */
export async function sendOtpEmail({ toEmail, otp, maskedEmail, expiryMinutes = 5, purpose = 'signup' }) {
  const fromEmail = (process.env.EMAIL_USER || process.env.SMTP_USER || process.env.EMAIL_FROM || '').trim();
  if (!fromEmail) {
    const error = new Error('Email delivery is not configured. Set EMAIL_USER and EMAIL_PASS in backend/.env.');
    error.statusCode = 503;
    throw error;
  }
  const action = purpose === 'login' ? 'sign in to your OXRO account' : 'verify your OXRO email address';
  
  const mailOptions = {
    from: `"OXRO" <${fromEmail}>`,
    to: toEmail,
    subject: 'Your OXRO Verification Code',
    text: `Your OXRO verification code to ${action} is ${otp}. It expires in ${expiryMinutes} minutes. Never share this code with anyone. OXRO support will never ask for your verification code or password. If you did not request this, please ignore this email.`,
    html: generateOtpHtmlTemplate({ otp, maskedEmail, expiryMinutes, purpose })
  };

  try {
    const transporter = getTransporter();
    const result = await transporter.sendMail(mailOptions);
    return {
      success: true,
      messageId: result.messageId
    };
  } catch (error) {
    console.error('Nodemailer SMTP delivery failed:', {
      code: error.code || 'unknown error',
      responseCode: error.responseCode || null
    });
    const deliveryError = new Error(
      error.statusCode ? error.message : 'Failed to deliver verification email. Please try again later.'
    );
    deliveryError.statusCode = error.statusCode || 502;
    throw deliveryError;
  }
}

export default {
  sendOtpEmail
};
