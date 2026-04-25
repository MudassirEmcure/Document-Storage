const nodemailer = require('nodemailer');
require('dotenv').config();

let transporter = null;

if (process.env.SMTP_USER && process.env.SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

async function sendEmail({ to, subject, html }) {
  if (!transporter) {
    console.log(`[Email skipped - SMTP not configured] To: ${to}, Subject: ${subject}`);
    return;
  }
  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to,
      subject,
      html,
    });
  } catch (err) {
    console.error('Email send failed (non-blocking):', err.message);
  }
}

async function sendDeleteNotification(document, deletedByUser, uploaderEmail) {
  await sendEmail({
    to: uploaderEmail,
    subject: `Document Deleted: ${document.doc_id}`,
    html: `
      <h3>Document Deleted</h3>
      <p>Your document <strong>${document.title}</strong> (${document.doc_id}) has been deleted by ${deletedByUser.name}.</p>
      <p>If you have questions, please contact your administrator.</p>
    `,
  });
}

async function sendExpiryWarning(document, uploaderEmail, daysLeft) {
  await sendEmail({
    to: uploaderEmail,
    subject: `Document Expiry Warning: ${document.doc_id} expires in ${daysLeft} day(s)`,
    html: `
      <h3>Document Expiry Warning</h3>
      <p>Document <strong>${document.title}</strong> (${document.doc_id}) will expire in <strong>${daysLeft} day(s)</strong>.</p>
      <p>Please take necessary action.</p>
    `,
  });
}

module.exports = { sendEmail, sendDeleteNotification, sendExpiryWarning };
