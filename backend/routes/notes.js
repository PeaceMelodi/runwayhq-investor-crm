const router = require('express').Router()
const auth = require('../middleware/auth')
const { getNotes, createNote, deleteNote } = require('../controllers/noteController')

router.get('/:investorId', auth, getNotes)
router.post('/:investorId', auth, createNote)
router.delete('/:investorId/:noteId', auth, deleteNote)

module.exports = router