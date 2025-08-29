import { useEffect, useState } from "react";
import "./BeerShop.css";

const BeerShop = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterRating, setFilterRating] = useState(false);
  const [filterPrice, setFilterPrice] = useState("all");
  const [sortKey, setSortKey] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");
  const [searchTerm, setSearchTerm] = useState("");

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch("https://api.sampleapis.com/beers/ale");
      const json = await res.json();
      setData(json);
    } catch {
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredData = data.filter((beer) => {
    if (filterRating && (!beer.rating || beer.rating.average < 4.5)) return false;

    if (filterPrice !== "all") {
      const priceNum = parseFloat(beer.price?.replace("$", "") || "0");
      switch (filterPrice) {
        case "under5":
          if (priceNum >= 5) return false;
          break;
        case "5to10":
          if (priceNum < 5 || priceNum > 10) return false;
          break;
        case "above10":
          if (priceNum <= 10) return false;
          break;
      }
    }

    if (
      searchTerm.trim() !== "" &&
      !beer.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
      return false;

    return true;
  });

  const sortedData = filteredData.sort((a, b) => {
    let valA = a[sortKey];
    let valB = b[sortKey];

    if (sortKey === "rating") {
      valA = a.rating?.average ?? 0;
      valB = b.rating?.average ?? 0;
    }

    if (sortKey === "price") {
      valA = parseFloat(valA?.replace("$", "")) || 0;
      valB = parseFloat(valB?.replace("$", "")) || 0;
    }

    if (typeof valA === "string") valA = valA.toLowerCase();
    if (typeof valB === "string") valB = valB.toLowerCase();

    if (valA < valB) return sortOrder === "asc" ? -1 : 1;
    if (valA > valB) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  return (
    <>
      <header className="header">
        <div className="logo">🍺 BeerShop</div>
        <input
          type="text"
          className="header-search"
          placeholder="Search beers by name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          autoComplete="off"
          spellCheck={false}
        />
      </header>

      <div className="container">
        <aside className="sidebar">
          <h3>Filters</h3>

          <div
            className="filter-group clickable"
            onClick={() => setFilterRating(!filterRating)}
          >
            <label>
              <input
                type="checkbox"
                checked={filterRating}
                onChange={(e) => setFilterRating(e.target.checked)}
              />{" "}
              Average Rating ≥ 4.5
            </label>
          </div>

          <div className="filter-group">
            <label>Price Range</label>
            <select
              value={filterPrice}
              onChange={(e) => setFilterPrice(e.target.value)}
            >
              <option value="all">All Prices</option>
              <option value="under5">Under $5</option>
              <option value="5to10">$5 to $10</option>
              <option value="above10">Above $10</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Sort By</label>
            <select
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value)}
            >
              <option value="name">Name</option>
              <option value="price">Price</option>
              <option value="rating">Rating</option>
            </select>

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              style={{ marginTop: 8 }}
            >
              <option value="asc">Ascending ↑</option>
              <option value="desc">Descending ↓</option>
            </select>
          </div>
        </aside>

        <main className="product-grid">
          {loading &&
            Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="product-card loading">
                <div className="image-placeholder skeleton"></div>
                <div className="info-placeholder">
                  <div className="line skeleton"></div>
                  <div className="line short skeleton"></div>
                  <div className="line skeleton"></div>
                  <div className="line skeleton"></div>
                </div>
              </div>
            ))}

          {!loading && sortedData.length === 0 && (
            <p style={{ gridColumn: "1 / -1", textAlign: "center", color: "#777" }}>
              No products match your filters or search.
            </p>
          )}

          {!loading &&
            sortedData.map((beer) => (
              <div key={beer.id} className="product-card" tabIndex={0}>
                <img
                  src={beer.image}
                  alt={beer.name}
                  className="product-image"
                  loading="lazy"
                />
                <div className="product-info">
                  <h2 className="product-title">{beer.name}</h2>
                  {beer.price && <p className="product-price">{beer.price}</p>}
                  <p className="product-tagline">{beer.tagline}</p>
                  <p className="product-description">{beer.description}</p>
                  {beer.rating && (
                    <p className="product-rating">
                      ⭐ {beer.rating.average} ({beer.rating.reviews} reviews)
                    </p>
                  )}
                </div>
              </div>
            ))}
        </main>
      </div>
    </>
  );
};

export default BeerShop;
