const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
require('dotenv').config()

const app = express()
app.use(cors())
app.use(express.json())

app.use('/api/auth', require('./routes/auth'))
app.use('/api/investors', require('./routes/investors'))
app.use('/api/notes', require('./routes/notes'))

const PORT = process.env.PORT || 5001
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('MongoDB connected!')
    app.listen(PORT, () => console.log(`RunwayHQ running on port ${PORT}`))
  })
  .catch(err => console.log(err))