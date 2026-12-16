import './env'
import config from './../config/config'
import app from './express'
import mongoose from 'mongoose'
import bidding from './controllers/bidding.controller'

// Connection URL
mongoose.Promise = global.Promise
mongoose.connect(config.mongoUri, { useNewUrlParser: true, useCreateIndex: true, useUnifiedTopology: true, useFindAndModify: false })
  .catch(() => { /* reported by the 'error' handler below */ })
mongoose.connection.on('error', (err) => {
  console.error('Cannot connect to MongoDB. Check MONGODB_URI in your .env file.')
  console.error(err.message)
})
mongoose.connection.once('open', () => console.info('Connected to MongoDB'))

const server = app.listen(config.port, (err) => {
  if (err) {
    console.log(err)
  }
  console.info('Server started on port %s.', config.port)
})

bidding(server)
