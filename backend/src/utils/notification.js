/**
 * Stub utility for sending SMS messages.
 * In a real application, integration with Twilio would go here.
 */
async function sendSMS(toPhone, message) {
  console.log(`\n--- [STUB SMS SEND] ---`);
  console.log(`To: ${toPhone}`);
  console.log(`Content: ${message}`);
  console.log(`-------------------------\n`);
  return { success: true, provider: 'stub', messageId: `msg-${Date.now()}` };
}

/**
 * Stub utility for sending Emails.
 * In a real application, integration with SendGrid or Nodemailer would go here.
 */
async function sendEmail(toEmail, subject, textContent) {
  console.log(`\n--- [STUB EMAIL SEND] ---`);
  console.log(`To: ${toEmail}`);
  console.log(`Subject: ${subject}`);
  console.log(`Content: ${textContent}`);
  console.log(`---------------------------\n`);
  return { success: true, provider: 'stub', messageId: `email-${Date.now()}` };
}

/**
 * High-level notification helpers for specific system events.
 */
const notifications = {
  notifyDonorNewRequest: async (donorPhone, donorName, patientName, bloodGroup, hospitalName, distance) => {
    const text = `Hi ${donorName}, emergency blood donation needed! Patient ${patientName} requires ${bloodGroup} blood at ${hospitalName} (${distance}km away). Please log in to your dashboard to respond!`;
    return sendSMS(donorPhone, text);
  },

  notifyRequesterDonorAccepted: async (requesterPhone, requesterName, donorName, donorPhone, bloodGroup) => {
    const text = `Good news ${requesterName}! Donor ${donorName} has accepted your request for ${bloodGroup} blood. You can contact them at ${donorPhone}. Right blood, right place, right time.`;
    return sendSMS(requesterPhone, text);
  }
};

module.exports = {
  sendSMS,
  sendEmail,
  notifications
};
