const Note = require('../models/Note')

exports.getNotes = async (req, res) => {
  try {
    const notes = await Note.find({
      userId: req.userId,
      investorId: req.params.investorId
    }).sort({ createdAt: -1 })
    res.json(notes)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.createNote = async (req, res) => {
  try {
    const { content, meetingDate } = req.body
    if (!content) return res.status(400).json({ message: 'Content is required' })
    const note = await Note.create({
      userId: req.userId,
      investorId: req.params.investorId,
      content,
      meetingDate: meetingDate || null,
    })
    res.status(201).json(note)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.deleteNote = async (req, res) => {
  try {
    await Note.findOneAndDelete({ _id: req.params.noteId, userId: req.userId })
    res.json({ message: 'Deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}