import './env'
import config from './../config/config'
import app from './express'
import mongoose from 'mongoose'
import bidding from './controllers/bidding.controller'

// Connection URL
mongoose.Promise = global.Promise
// Keep trying until the database answers, so a short network/Atlas hiccup at
// startup doesn't leave the site broken until someone restarts it.
const connectWithRetry = () => {
  mongoose.connect(config.mongoUri, { useNewUrlParser: true, useCreateIndex: true, useUnifiedTopology: true, useFindAndModify: false, serverSelectionTimeoutMS: 10000, connectTimeoutMS: 10000 })
    .catch((err) => {
      console.error('Cannot connect to MongoDB (' + err.message.slice(0, 120) + ')')
      console.error('Check MONGODB_URI in .env and Atlas > Network Access. Retrying in 5 seconds...')
      setTimeout(connectWithRetry, 5000)
    })
}
connectWithRetry()
mongoose.connection.on('disconnected', () => console.error('MongoDB disconnected. The driver will reconnect automatically.'))
mongoose.connection.once('open', () => console.info('Connected to MongoDB'))

const server = app.listen(config.port, (err) => {
  if (err) {
    console.log(err)
  }
  console.info('Server started on port %s.', config.port)
})

bidding(server)
