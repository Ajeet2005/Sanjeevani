export const DEMO_OTP = '123456';
export const DEMO_OTP_LIFETIME_MS = 5 * 60 * 1000;
export const DEMO_OTP_MAX_ATTEMPTS = 5;

export function isDemoOtpExpired(sentAt, now = Date.now()) {
  return !Number.isFinite(sentAt) || now - sentAt >= DEMO_OTP_LIFETIME_MS;
}

export function isDemoOtpValid(value, sentAt, now = Date.now()) {
  return String(value || '').trim() === DEMO_OTP && !isDemoOtpExpired(sentAt, now);
}