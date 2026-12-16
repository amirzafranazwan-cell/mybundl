import { useEffect, useState } from "react";

const FILTERS = [
  { label: "All", value: "" },
  { label: "Sell", value: "fixed" },
  { label: "Auction", value: "auction" },
  { label: "Free", value: "donation" },
];

function priceText(item) {
  if (item.type === "fixed") return `RM${item.price}`;
  if (item.type === "auction") return `RM${item.highestBid} bid`;
  return "FREE";
}

const TAG = { fixed: "Fixed", auction: "Auction", donation: "Donation" };

export default function App() {
  const [filter, setFilter] = useState("");
  const [search, setSearch] = useState("");
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/listings${filter ? `?type=${filter}` : ""}`)
      .then((r) => r.json())
      .then(setItems)
      .catch(() => setError("Cannot reach the server. Is it running? (cd server, npm run dev)"));
  }, [filter]);

  const shown = items.filter((i) => i.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="app">
      <header className="header">
        <h1>MyBundl</h1>
        <span className="tagline">Sell it. Bid it. Give it.</span>
      </header>

      <main className="content">
        <input
          className="search"
          placeholder="Search clothes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="chips">
          {FILTERS.map((f) => (
            <button
              key={f.label}
              className={`chip ${filter === f.value ? "on" : ""}`}
              onClick={() => setFilter(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>

        {error && <p className="error">{error}</p>}

        <div className="grid">
          {shown.map((item) => (
            <div key={item.id} className="card">
              <div className="photo">
                <span className={`tag ${item.type}`}>{TAG[item.type]}</span>
              </div>
              <p className="name">{item.name} ({item.size})</p>
              <p className="price">{priceText(item)}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
