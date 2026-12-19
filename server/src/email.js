const { Resend } = require('resend');

async function sendReportEmail({ to, reportUrl }) {
  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) return { status: 'not_configured' };
  const resend = new Resend(process.env.RESEND_API_KEY);
  const result = await resend.emails.send({
    from: process.env.EMAIL_FROM,
    to,
    subject: 'Your TokenWise optimization report',
    html: `<p>Your TokenWise report is ready.</p><p><a href="${reportUrl}">View your shareable report</a></p><p>The public report does not include your email or company name.</p>`
  });
  if (result.error) throw new Error(result.error.message || 'Email provider rejected the request');
  return { status: 'sent', id: result.data?.id || null };
}
module.exports = { sendReportEmail };
