# MyBundl: to-do list before launch

This is what's left to make MyBundl safe and fully working for real users.
Work through it **top to bottom**. Each phase depends on the ones above it.

- Tick a box (`- [x]`) when the work is merged into `main`.
- Put your name after an item when you start it, so two people don't do the same work. Example: `(Syukri)`.
- One branch and one pull request per item (or a few small related items). Don't push straight to `main`.

Last updated: 17 Dec 2026

---

## Where things stand

| Area | Status |
|---|---|
| Sign up / sign in | Works. Weak password hashing, and tokens never expire (see Phase 1) |
| Front page, Shops, Auctions, Profile, Free items | New design done |
| Follow + rating | Works, but anyone can rate anyone (see Phase 2) |
| Free items (donate / claim) | Works. There's no way to contact the giver except the pickup note |
| Product page, Cart, Checkout, Orders, Seller pages | Work, but still the old layout with the new colors |
| Payments (Stripe) | **Not set up.** No keys, and it charges in USD |
| Live bidding | Works, but **not secure** (see Phase 1) |
| Hosting | Only runs on our laptops |
| Tests | None |

---

## Phase 1: Security fixes (must do before anyone outside the team uses it)

- [ ] **Change the MongoDB Atlas password.** It has been shared in chats and screenshots. Make a new one under Atlas → *Database Access*, then send it to the team privately (not in the group chat). Everyone updates their own `.env`.
- [ ] **Secure live bidding.** [server/controllers/bidding.controller.js](server/controllers/bidding.controller.js) trusts whatever the browser sends:
  - The bidder's identity comes from the browser, so someone could bid as another user. Check the JWT when the socket connects, and use *that* user as the bidder.
  - Reject bids that are below `startingBid`, made before `bidStart` or after `bidEnd`, or made by the seller on their own auction.
  - Send an error back to the bidder when a bid is rejected (right now it fails silently).
- [ ] **Stronger password hashing.** [server/models/user.model.js](server/models/user.model.js) uses `sha1`. Switch to `bcrypt`. Existing users' passwords should be upgraded the next time they sign in.
- [ ] **Make sign-in tokens expire.** In [server/controllers/auth.controller.js](server/controllers/auth.controller.js), give `jwt.sign` an `expiresIn` (for example `7d`). Make the cookie `httpOnly` and `secure` in production.
- [ ] **Limit uploads.** formidable accepts any file of any size. Allow only images (jpg, png, webp) up to about 5 MB, in every place that takes uploads: products, auctions, banners and donations.
- [ ] **Escape search text.** The search in `feed` and `product.list` puts the user's text straight into `$regex`. Escape special characters first.
- [ ] **Rate-limit sign-in and sign-up**, for example with `express-rate-limit`, to slow down password guessing.
- [ ] **Lock down CORS.** `cors()` currently allows every website. Allow only our own domain in production.
- [ ] Run `npm audit`, then upgrade packages that have known security problems. **Don't** use `npm audit fix --force`, because it breaks webpack 4.

## Phase 2: Core features so people can really buy, sell and give

### Payments and orders
- [ ] **Decide how people pay:**
  - **(a)** Stripe in MYR, which needs a Stripe account and Stripe Connect for sellers; or
  - **(b)** simpler for students: no online payment. The buyer reserves the item and pays the seller in person (cash or DuitNow) when they meet.

  Decide as a team before building the rest of this section.
- [ ] Make the currency the same everywhere. The new pages show **RM** (`CURRENCY` in [client/core/ui.js](client/core/ui.js)), while Cart, Checkout and Stripe use **USD** (`currency: "usd"` in [server/controllers/user.controller.js](server/controllers/user.controller.js)).
- [ ] Preloved items are usually one of a kind. ~~Default the quantity to **1**~~ (done in the new sell form). Still to do: mark the item *Sold* once it's ordered.
- [ ] After a purchase, show the buyer and seller each other's contact or meet-up details (like the free items' pickup note).
- [ ] Fix `AddToCart`: it lets people add items with quantity `0` (`quantity >= 0`).

### Selling
- [x] **Removed shops.** A user's profile is their shop. Products, auctions and free items belong to the user directly, and every signed-in user can sell (no Seller switch). Post an item at `/sell`, edit it at `/product/edit/:id`, and see sales at `/seller/orders`.
- [ ] Add **size** and **condition** to products, as donations already have. Clothes need these.
- [ ] Replace the free-text **category** with a fixed list (Shirts, T-shirts, Pants, Jackets, Dresses, Shoes, Accessories). Today "shirt", "Shirt" and "shirts" all become separate categories.
- [ ] Allow **multiple photos** per product (front, back, close-up).

### Trust and safety
- [ ] **Only allow ratings after a real transaction**: the buyer of a completed order, or the person who claimed a free item that was marked *Given*. Right now anyone can rate anyone.
- [ ] **Report button** on products, profiles and auctions, and a simple **admin page** to hide reported content and ban users. (We need an `admin` flag on users.)
- [ ] **Email verification** when someone signs up. Optionally, only allow `@student.uthm.edu.my` addresses.
- [ ] **Forgot password** (reset link sent by email).

### Communication
- [ ] **Notifications** (on the site, or by email) for: outbid, auction won or ended, item sold, free item claimed, new follower.
- [ ] **Auction end:** decide what happens when an auction finishes. Notify the winner and seller, and create an order, or show contact details.
- [ ] (Nice to have) simple buyer ↔ seller **chat**. Until then, the pickup or contact note is the only way to get in touch.

## Phase 3: Finish the UI

- [ ] Redesign the **product page** in the new style (gallery, size, condition, seller card, "You might also like"). Use reference image 3 (Nextgen).
- [ ] Redesign **Cart, Checkout, Orders, Sign in, Sign up, New/Edit auction and the Auction page** in the same style. They currently use the old Material-UI layouts with the new colors.
- [ ] Replace the front-page hero and "Fresh drops" photos with real styled photos of clothes being worn. Right now they use the newest product photos.
- [ ] Test on **phones** (most students will use the site there): Android Chrome and iPhone Safari, at 360 px and 390 px wide.
- [ ] Loading states, plus friendly messages when the server or network fails.
- [ ] Fix hydration warnings: the server renders "signed out / cart 0", then the browser changes it.
- [ ] Accessibility check: alt text on photos, color contrast, and everything usable with the keyboard.

## Phase 4: Hosting and launch

- [ ] **Fix the production build.** [server/express.js](server/express.js) always calls `devBundle.compile(app)`, which must be off in production. Wrap it in `if (process.env.NODE_ENV !== 'production')`. Then check that `npm run build && npm start` works.
- [ ] **Move images out of MongoDB** (to Cloudinary or S3, both have free tiers). They're stored as Buffers today, and the free Atlas tier has only 512 MB.
- [ ] **Pick a host** that supports websockets for live bidding, such as Render or Railway. Set the environment variables there: `MONGODB_URI`, `JWT_SECRET`, `NODE_ENV=production`, plus the Stripe keys if we use Stripe.
- [ ] Atlas *Network Access*: allow only the host's IP address, or keep `0.0.0.0/0` but with a strong password (see Phase 1).
- [ ] Turn on **automatic backups** of the database, or a weekly `mongodump`.
- [ ] Add a **Privacy Policy** (Malaysia's PDPA: we store names, emails and phone numbers in pickup notes) and **Terms of Use** (banned items, refunds, meeting safely).
- [ ] Error logging (for example the Sentry free tier) so we find out when something breaks.
- [ ] Domain name and HTTPS (most hosts include HTTPS).

## Phase 5: Quality (ongoing)

- [ ] Add a few **API tests** (Jest + Supertest) for sign up, sign in, create product, bidding rules, and claiming a free item.
- [ ] Add a **seed script** that creates demo users, products, auctions and free items. Mark the demo data so one command can delete it.
- [ ] Add ESLint and Prettier so everyone's code looks the same.
- [ ] Update the README with the new pages and the `.env` variables.
- [ ] Later: upgrade the old packages (webpack 4 → 5, React 16 → 18, Material-UI 4 → MUI 5, mongoose 5 → 8, express-jwt 5 → 8). This is a big job, so do it in its own branch after launch.

---

## Where the code lives

| What | Files |
|---|---|
| How data fits together | **User** → Products, Auctions, Free items, Followers/Ratings. There are no shops: the profile page *is* the shop. |
| Sell / edit an item (one shared form) | [client/product/ProductForm.js](client/product/ProductForm.js), [server/controllers/product.controller.js](server/controllers/product.controller.js) |
| Orders for a seller's items | [client/order/SellerOrders.js](client/order/SellerOrders.js), [server/controllers/order.controller.js](server/controllers/order.controller.js) |
| Shared styles and colors (one place for the whole look) | [client/core/GlobalStyles.js](client/core/GlobalStyles.js), [client/theme.js](client/theme.js) |
| Shared UI pieces (cards, stars, avatar, price format) | [client/core/ui.js](client/core/ui.js) |
| Front page, header, footer | [client/core/](client/core/) |
| Follow, rating, banner, sellers, feed (server) | [server/controllers/social.controller.js](server/controllers/social.controller.js), [server/routes/social.routes.js](server/routes/social.routes.js) |
| Free items (server and pages) | [server/controllers/donation.controller.js](server/controllers/donation.controller.js), [client/donation/](client/donation/) |
| Live bidding | [server/controllers/bidding.controller.js](server/controllers/bidding.controller.js), [client/auction/Bidding.js](client/auction/Bidding.js) |
| Settings read from `.env` | [config/config.js](config/config.js) |

## Running it locally

1. Install **Node 22** (not 25).
2. Copy `.env.example` to `.env` and fill in `MONGODB_URI` and `JWT_SECRET`. Ask the team for the values, and **never commit `.env`**.
3. Run `npm install`, then `npm run development`, then open http://localhost:3000.
4. Changes to files in `server/` restart the server automatically. Changes to files in `client/` reload in the browser.
