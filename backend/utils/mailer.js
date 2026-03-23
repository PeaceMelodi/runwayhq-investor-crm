const { Resend } = require('resend')
require('dotenv').config()

const resend = new Resend(process.env.RESEND_API_KEY)

const sendFollowUpEmail = async (to, investorName, firm) => {
  try {
    await resend.emails.send({
      from: 'RunwayHQ <onboarding@resend.dev>',
      to,
      subject: `⏰ RunwayHQ: Follow up with ${investorName}`,
      html: `
        <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 24px; background: #0f172a; color: #ffffff; border-radius: 12px;">
          <h2 style="color: #ffffff; margin-bottom: 8px;">⏰ Follow-Up Reminder</h2>
          <h3 style="color: #94a3b8; margin-bottom: 16px;">${investorName}${firm ? ` · ${firm}` : ''}</h3>
          <p style="color: #cbd5e1; line-height: 1.6;">It is time to follow up with <strong>${investorName}</strong>. Log in to RunwayHQ to review your notes and send that message.</p>
          <hr style="border-color: #1e293b; margin: 24px 0;" />
          <p style="color: #475569; font-size: 12px;">This reminder was sent by RunwayHQ.</p>
        </div>
      `
    })
    console.log(`Follow-up email sent for investor: ${investorName}`)
  } catch (error) {
    console.log('Email error:', error.message)
  }
}

module.exports = { sendFollowUpEmail }