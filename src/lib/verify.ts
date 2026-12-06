import crypto from 'crypto';
import { ensureSchema, getSql } from './db';
import { notifyCustomer } from './notify';
import { siteUrl } from './site';

export async function sendVerificationEmail(userId: string, email: string) {
  await ensureSchema();
  const sql = getSql();
  const token = crypto.randomBytes(32).toString('hex');
  const hash = crypto.createHash('sha256').update(token).digest('hex');
  await sql`INSERT INTO email_verifications (token_hash, user_id, expires_at) VALUES (${hash}, ${userId}, NOW() + INTERVAL '2 days')`;
  await notifyCustomer(email, {
    type: 'account',
    title: 'تأیید ایمیل BeyondAI',
    body: `برای فعال شدن ثبت سفارش، ایمیلتان را با این لینک تأیید کنید:\n${siteUrl()}/api/auth/verify?token=${token}`,
  });
}
