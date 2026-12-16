#!/usr/bin/env node
// Sends every report JSON in a folder ({subject, html, text}) by email, then deletes it.
//   node scripts/send-email.mjs DIR [--dry-run]
// Secrets (set as GitHub repository secrets): SMTP_USER (a Gmail address), SMTP_PASS (a Gmail "app password", NOT the normal
// password), ALERT_TO (who gets it; commas for several). Optional SMTP_HOST (default smtp.gmail.com), SMTP_FROM.
// The recipient is a secret on purpose: this repository is public.
import { readdirSync, readFileSync, unlinkSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import nodemailer from 'nodemailer';

const dir = process.argv[2];
const dry = process.argv.includes('--dry-run');
if (!dir || !existsSync(dir)) { console.log('No reports folder; nothing to send.'); process.exit(0); }
const files = readdirSync(dir).filter(f => f.endsWith('.json')).sort();
if (!files.length) { console.log('No reports to send.'); process.exit(0); }
const { SMTP_USER, SMTP_PASS, ALERT_TO } = process.env;
if (dry || !SMTP_USER || !SMTP_PASS || !ALERT_TO) {
  console.log(`${dry ? 'Dry run' : 'Email is not set up (SMTP_USER, SMTP_PASS, ALERT_TO)'}: ${files.length} report(s) NOT sent:`);
  for (const f of files) console.log(' -', JSON.parse(readFileSync(join(dir, f), 'utf8')).subject);
  process.exit(dry ? 0 : 0);
}
const tx = nodemailer.createTransport({ host: process.env.SMTP_HOST || 'smtp.gmail.com', port: 465, secure: true, auth: { user: SMTP_USER, pass: SMTP_PASS } });
for (const f of files) {
  const r = JSON.parse(readFileSync(join(dir, f), 'utf8'));
  await tx.sendMail({ from: process.env.SMTP_FROM || `Intelligence Quest <${SMTP_USER}>`, to: ALERT_TO, subject: r.subject, text: r.text, html: r.html });
  console.log('Sent:', r.subject);
  unlinkSync(join(dir, f));
}
