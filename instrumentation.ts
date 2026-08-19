const CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000; // once a day

export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;

  const { runLicenseReminderCheck } = await import('@/lib/licenseReminders');

  const runCheck = async () => {
    try {
      const result = await runLicenseReminderCheck();
      if (result.skipped) {
        console.log(`[license-reminders] skipped: ${result.skipped}`);
      } else {
        console.log(`[license-reminders] checked ${result.checked} subscriptions, sent ${result.remindersSent} reminder(s)`);
      }
    } catch (err) {
      console.error('[license-reminders] check failed:', err);
    }
  };

  setTimeout(runCheck, 30_000);
  setInterval(runCheck, CHECK_INTERVAL_MS);
}