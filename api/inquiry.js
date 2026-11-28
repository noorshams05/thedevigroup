// Vercel Serverless Function: POST /api/inquiry
// Sends merchant inquiries + referral partner applications by email using Resend (https://resend.com).
// Required env vars (Vercel -> Project -> Settings -> Environment Variables):
//   RESEND_API_KEY     your Resend API key
//   INQUIRY_TO_EMAIL   where leads go (comma-separate several)
//   FROM_EMAIL         optional, e.g. 'The Devi Group <leads@thedevigroup.com>' (domain must be verified in Resend)

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clean = (v) => String(v == null ? '' : v).slice(0, 4000).trim();
const label = (k) => k.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  b = b || {};

  // honeypot: bots fill this hidden field
  if (b.company_website) return res.status(200).json({ ok: true });

  const email = clean(b.email);
  const name = clean(b.name);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ ok: false, error: 'invalid_input' });
  }

  const key = process.env.RESEND_API_KEY;
  const to = (process.env.INQUIRY_TO_EMAIL || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (!key || !to.length) return res.status(500).json({ ok: false, error: 'not_configured' });

  const kind = b.type === 'partner' ? 'Referral Partner Application' : 'Merchant Inquiry';
  const skip = new Set(['type', 'company_website', 'consent']);
  const entries = Object.entries(b).filter(([k]) => !skip.has(k)).map(([k, v]) => [label(k), clean(v)]).filter(([, v]) => v);

  const html = '<h2 style="font-family:Georgia,serif;color:#060549">' + esc(kind) + '</h2>' +
    '<table cellpadding="8" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">' +
    entries.map(([k, v]) => '<tr><td style="border-bottom:1px solid #eee;color:#7C5B1C;vertical-align:top"><b>' + esc(k) + '</b></td><td style="border-bottom:1px solid #eee;white-space:pre-wrap">' + esc(v) + '</td></tr>').join('') +
    '</table><p style="font-size:12px;color:#888">Submitted via thedevigroup.com</p>';
  const text = kind + '\n\n' + entries.map(([k, v]) => k + ': ' + v).join('\n');

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.FROM_EMAIL || 'The Devi Group <onboarding@resend.dev>',
        to,
        reply_to: email,
        subject: kind + ': ' + name + (b.business_name ? ' (' + clean(b.business_name) + ')' : ''),
        html,
        text,
      }),
    });
    if (!r.ok) return res.status(502).json({ ok: false, error: 'mail_failed' });
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(502).json({ ok: false, error: 'mail_failed' });
  }
};
