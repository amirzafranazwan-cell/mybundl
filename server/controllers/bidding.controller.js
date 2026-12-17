import Auction from '../models/auction.model'

// Live bidding over socket.io. Everyone viewing an auction joins its room and
// receives each new bid; a rejected bid gets a 'bid error' back to the sender only.
export default (server) => {
    const io = require('socket.io').listen(server)
    io.on('connection', function(socket){
        socket.on('join auction room', data => {
            if (data && data.room) socket.join(data.room)
        })
        socket.on('leave auction room', data => {
            if (data && data.room) socket.leave(data.room)
        })
        socket.on('new bid', data => {
            if (data && data.room && data.bidInfo) bid(socket, data.bidInfo, data.room)
        })
    })

    const bid = async (socket, info, auctionId) => {
        try {
          const amount = Number(info.bid)
          const bidderId = info.bidder && info.bidder._id
          if (!(amount > 0) || !bidderId) return socket.emit('bid error', 'Enter a valid bid amount.')

          const auction = await Auction.findById(auctionId).select('bidStart bidEnd startingBid seller bids').lean()
          if (!auction) return socket.emit('bid error', 'This auction no longer exists.')
          const now = new Date()
          if (now < new Date(auction.bidStart)) return socket.emit('bid error', 'Bidding has not started yet.')
          if (now >= new Date(auction.bidEnd)) return socket.emit('bid error', 'This auction has ended.')
          if (String(auction.seller) === String(bidderId)) return socket.emit('bid error', "You can't bid on your own auction.")
          const top = auction.bids && auction.bids[0]
          if (!top && amount < (auction.startingBid || 0)) return socket.emit('bid error', 'The first bid must be at least the starting bid.')

          // only saved if it is still higher than the current top bid (another bid may have just landed)
          const result = await Auction.findOneAndUpdate(
            {_id: auctionId, $or: [{'bids.0.bid': {$lt: amount}}, {bids: {$eq: []}}]},
            {$push: {bids: {$each: [{bid: amount, time: now, bidder: bidderId}], $position: 0}}},
            {new: true})
            .select('-image')
            .populate('bids.bidder', '_id name')
            .populate('seller', '_id name')
            .exec()
          if (!result) return socket.emit('bid error', 'Someone just placed a higher bid. Try a higher amount.')
          io.to(auctionId).emit('new bid', result)
        } catch(err) {
          console.log(err)
          socket.emit('bid error', 'Could not place your bid. Please try again.')
        }
    }
}
