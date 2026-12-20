import test from 'node:test';
import assert from 'node:assert/strict';
import { DEMO_OTP, DEMO_OTP_LIFETIME_MS, isDemoOtpExpired, isDemoOtpValid } from './demoOtp.js';

test('demo OTP accepts only the displayed code before its expiry time', () => {
  const sentAt = 1000;
  assert.equal(isDemoOtpValid(DEMO_OTP, sentAt, sentAt + 100), true);
  assert.equal(isDemoOtpValid('654321', sentAt, sentAt + 100), false);
  assert.equal(isDemoOtpExpired(sentAt, sentAt + DEMO_OTP_LIFETIME_MS), true);
  assert.equal(isDemoOtpValid(DEMO_OTP, sentAt, sentAt + DEMO_OTP_LIFETIME_MS), false);
});