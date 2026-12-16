import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

// Sample data for now. Later we will move this to MongoDB.
// type: "fixed" (sell), "auction" (bid) or "donation" (free)
let listings = [
  { id: 1, name: "Denim jacket", size: "M", condition: 8, type: "fixed", price: 15, seller: "amir" },
  { id: 2, name: "Vintage tee", size: "L", condition: 7, type: "auction", startPrice: 5, highestBid: 8,
    endsAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), bids: [], seller: "syukri" },
  { id: 3, name: "Baju kurung", size: "S", condition: 9, type: "donation", pickup: "UTHM Parit Raja",
    requests: [], seller: "hazeeq" },
  { id: 4, name: "Cargo pants", size: "M", condition: 8, type: "fixed", price: 20, seller: "hariz" },
];
let nextId = 5;

// List all items (optional filter: /api/listings?type=auction)
app.get("/api/listings", (req, res) => {
  const { type } = req.query;
  res.json(type ? listings.filter((l) => l.type === type) : listings);
});

// Get one item
app.get("/api/listings/:id", (req, res) => {
  const item = listings.find((l) => l.id === Number(req.params.id));
  if (!item) return res.status(404).json({ error: "Item not found" });
  res.json(item);
});

// Create a new listing
app.post("/api/listings", (req, res) => {
  const { name, size, condition, type } = req.body;
  if (!name || !["fixed", "auction", "donation"].includes(type)) {
    return res.status(400).json({ error: "name and a valid type are required" });
  }
  const item = { id: nextId++, ...req.body };
  if (type === "auction") { item.highestBid = Number(item.startPrice) || 0; item.bids = []; }
  if (type === "donation") item.requests = [];
  listings.push(item);
  res.status(201).json(item);
});

// Place a bid on an auction item
app.post("/api/listings/:id/bid", (req, res) => {
  const item = listings.find((l) => l.id === Number(req.params.id));
  if (!item || item.type !== "auction") return res.status(404).json({ error: "Auction not found" });
  if (new Date(item.endsAt) < new Date()) return res.status(400).json({ error: "Auction has ended" });
  const amount = Number(req.body.amount);
  if (!(amount > item.highestBid)) {
    return res.status(400).json({ error: `Bid must be more than RM${item.highestBid}` });
  }
  item.highestBid = amount;
  item.bids.push({ user: req.body.user || "guest", amount, at: new Date().toISOString() });
  res.json(item);
});

// Request a donation item
app.post("/api/listings/:id/request", (req, res) => {
  const item = listings.find((l) => l.id === Number(req.params.id));
  if (!item || item.type !== "donation") return res.status(404).json({ error: "Donation item not found" });
  item.requests.push({ user: req.body.user || "guest", reason: req.body.reason || "" });
  res.json({ message: "Request sent. The owner will choose one person.", count: item.requests.length });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`MyBundl API running at http://localhost:${PORT}`));
