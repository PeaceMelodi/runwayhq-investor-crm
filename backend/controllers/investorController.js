const Investor = require('../models/Investor')

exports.getAll = async (req, res) => {
  try {
    const { search, stage } = req.query
    const query = { userId: req.userId }
    if (stage) query.stage = stage
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { firm: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ]
    }
    const investors = await Investor.find(query).sort({ createdAt: -1 })
    res.json(investors)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.getOne = async (req, res) => {
  try {
    const investor = await Investor.findOne({ _id: req.params.id, userId: req.userId })
    if (!investor) return res.status(404).json({ message: 'Investor not found' })
    res.json(investor)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.create = async (req, res) => {
  try {
    const { name, firm, email, linkedin, stage, amount, committed, followUpDate, tags } = req.body
    if (!name) return res.status(400).json({ message: 'Investor name is required' })
    const investor = await Investor.create({
      userId: req.userId,
      name, firm, email, linkedin, stage,
      amount: amount || 0,
      committed: committed || 0,
      followUpDate: followUpDate || null,
      tags: tags || [],
    })
    res.status(201).json(investor)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.update = async (req, res) => {
  try {
    const investor = await Investor.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body,
      { new: true }
    )
    if (!investor) return res.status(404).json({ message: 'Investor not found' })
    res.json(investor)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.remove = async (req, res) => {
  try {
    const investor = await Investor.findOneAndDelete({ _id: req.params.id, userId: req.userId })
    if (!investor) return res.status(404).json({ message: 'Investor not found' })
    res.json({ message: 'Deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.getDashboard = async (req, res) => {
  try {
    const investors = await Investor.find({ userId: req.userId })
    const total = investors.length
    const byStage = {
      'Contacted': 0,
      'Meeting Scheduled': 0,
      'Pitch Done': 0,
      'Term Sheet': 0,
      'Closed Won': 0,
      'Closed Lost': 0,
    }
    let totalTargeted = 0
    let totalCommitted = 0

    investors.forEach(inv => {
      byStage[inv.stage] = (byStage[inv.stage] || 0) + 1
      totalTargeted += inv.amount || 0
      totalCommitted += inv.committed || 0
    })

    res.json({ total, byStage, totalTargeted, totalCommitted })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}