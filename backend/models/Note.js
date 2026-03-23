const mongoose = require('mongoose')

const noteSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  investorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Investor', required: true },
  content: { type: String, required: true },
  meetingDate: { type: Date, default: null },
}, { timestamps: true })

module.exports = mongoose.model('Note', noteSchema)