const cron = require('node-cron');
const { Op } = require('sequelize');
const { Document, User } = require('../models');
const { sendExpiryWarning } = require('../utils/emailService');

function startExpiryScheduler() {
  // Runs daily at 08:00 IST (02:30 UTC)
  cron.schedule('30 2 * * *', async () => {
    console.log('[Scheduler] Running expiry check...');
    try {
      const warningDays = [30, 7, 1];
      for (const days of warningDays) {
        const targetDate = new Date();
        targetDate.setDate(targetDate.getDate() + days);
        const dateStr = targetDate.toISOString().split('T')[0];

        const docs = await Document.findAll({
          where: { is_active: true, expiry_date: dateStr },
          include: [{ association: 'uploader', attributes: ['email', 'name'] }],
        });

        for (const doc of docs) {
          if (doc.uploader?.email) {
            await sendExpiryWarning(doc, doc.uploader.email, days);
          }
        }
        console.log(`[Scheduler] Sent ${docs.length} expiry warnings for ${days}-day threshold`);
      }
    } catch (err) {
      console.error('[Scheduler] Expiry check failed:', err.message);
    }
  });

  console.log('[Scheduler] Expiry scheduler started');
}

module.exports = { startExpiryScheduler };
