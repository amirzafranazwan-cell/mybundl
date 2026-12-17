# MyBundl

**Sell it. Bid it. Give it.**

MyBundl is a preloved clothing ("online bundle") marketplace for BIK 20803 Creativity and Innovation (UTHM, Section 1).
Every user's profile is their shop: post clothes to **sell**, run live **auctions** with real-time bidding, and **give away** clothes for free.

Built with the MERN stack (MongoDB, Express, React, Node.js) and Socket.IO for live bidding.
Based on the open-source [MERN Marketplace with bidding](https://github.com/PacktPublishing/Full-Stack-React-Projects-Second-Edition/tree/master/Chapter09/mern-marketplace-bidding) by Shama Hoque (MIT licence, see LICENSE.md).

## What you need
- [Node.js](https://nodejs.org) 18 or newer
- A MongoDB database. The easiest is a free **MongoDB Atlas** cluster (cloud.mongodb.com)
- Stripe test keys only if you want card payments (optional)

## First-time setup
1. Copy `.env.example` to a new file named `.env`
2. In `.env`, set `MONGODB_URI` to your Atlas connection string and change `JWT_SECRET` to any long random text
3. Install packages:
   ```
   npm install
   ```

## Run in development
```
npm run development
```
Open http://localhost:3000. The website and the server run together in **one terminal**.
The first start takes about 30-60 seconds while the website compiles.

## Run in production
```
npm run build
npm start
```

## Folder structure
```
client/    React website (home, profiles/shops, products, auctions, free items, cart)
server/    Express API, MongoDB models, live bidding (Socket.IO)
config/    Settings (read from .env)
```

## Team
- Mohammad Amir Zafran bin Azwan
- Muhammad Syukri bin Zainuddin
- Hazeeq Aiman bin Ahmad
- Amir Hariz bin Samsul Nazim
