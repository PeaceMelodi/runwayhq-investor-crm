const mongoose = require('mongoose')

const STAGES = ['Contacted', 'Meeting Scheduled', 'Pitch Done', 'Term Sheet', 'Closed Won', 'Closed Lost']

const investorSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  firm: { type: String, trim: true, default: '' },
  email: { type: String, trim: true, default: '' },
  linkedin: { type: String, trim: true, default: '' },
  stage: { type: String, enum: STAGES, default: 'Contacted' },
  amount: { type: Number, default: 0 }, // target amount in USD
  committed: { type: Number, default: 0 }, // committed amount in USD
  followUpDate: { type: Date, default: null },
  followUpSent: { type: Boolean, default: false },
  tags: [{ type: String }],
}, { timestamps: true })

module.exports = mongoose.model('Investor', investorSchema)