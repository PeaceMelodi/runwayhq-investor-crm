const cron = require('node-cron')
const Investor = require('../models/Investor')
const User = require('../models/User')
const { sendFollowUpEmail } = require('./mailer')

const startScheduler = () => {
  cron.schedule('* * * * *', async () => {
    try {
      const now = new Date()
      const dueInvestors = await Investor.find({
        followUpDate: { $lte: now },
        followUpSent: false,
      })

      for (const investor of dueInvestors) {
        try {
          await Investor.findByIdAndUpdate(investor._id, { followUpSent: true })
          const user = await User.findById(investor.userId)
          if (user) {
            await sendFollowUpEmail(user.email, investor.name, investor.firm)
          }
        } catch (err) {
          console.log(`Error processing investor ${investor._id}:`, err.message)
        }
      }
    } catch (error) {
      console.log('Scheduler error:', error.message)
    }
  })

  console.log('RunwayHQ scheduler started!')
}

module.exports = { startScheduler }