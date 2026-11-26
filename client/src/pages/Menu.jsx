import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";

import FoodCard from "../components/FoodCard";
import SectionTitle from "../components/SectionTitle";
import { apiRequest } from "../api/api";

export default function Menu() {
  const [menuItems, setMenuItems] = useState([]);
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ============================================
  // Load menu from backend
  // ============================================
  useEffect(() => {
    const loadMenu = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await apiRequest("/menu");

        setMenuItems(data.menu || data.items || []);
      } catch (err) {
        console.error("Failed to load menu:", err);

        setError(
          err.message || "Failed to load menu"
        );
      } finally {
        setLoading(false);
      }
    };

    loadMenu();
  }, []);

  // ============================================
  // Create categories from database menu items
  // ============================================
  const categories = useMemo(() => {
    const uniqueCategories = [
      ...new Set(
        menuItems
          .map((item) => item.category)
          .filter(Boolean)
      ),
    ];

    return ["All", ...uniqueCategories];
  }, [menuItems]);

  // ============================================
  // Filter menu
  // ============================================
  const filtered = useMemo(() => {
    return menuItems.filter((item) => {
      const categoryMatch =
        category === "All" ||
        item.category === category;

      const queryText =
        `${item.name || ""} ${
          item.description || ""
        }`.toLowerCase();

      const queryMatch = queryText.includes(
        query.toLowerCase()
      );

      return categoryMatch && queryMatch;
    });
  }, [menuItems, category, query]);

  return (
    <main>
      {/* Page Banner */}
      <section className="page-banner">
        <div className="container">
          <span className="eyebrow light">
            FRESH FROM THE KITCHEN
          </span>

          <h1>Our Menu</h1>

          <p>
            Comfort food, coffee and café favorites.
          </p>
        </div>
      </section>

      {/* Menu Section */}
      <section className="section">
        <div className="container">
          <SectionTitle
            title="Choose your favorite"
            text="Browse the menu and add anything you like to your cart."
          />

          {/* Toolbar */}
          <div className="menu-toolbar">
            <div className="search-box">
              <Search size={19} />

              <input
                value={query}
                onChange={(e) =>
                  setQuery(e.target.value)
                }
                placeholder="Search food..."
              />
            </div>

            <div className="category-tabs">
              {categories.map((item) => (
                <button
                  key={item}
                  className={
                    category === item
                      ? "selected"
                      : ""
                  }
                  onClick={() =>
                    setCategory(item)
                  }
                >
                  {item}
                </button>
              ))}
            </div>

            <span className="result-count">
              <SlidersHorizontal size={16} />

              {filtered.length} items
            </span>
          </div>

          {/* Loading */}
          {loading && (
            <div className="empty-state">
              <h3>Loading menu...</h3>

              <p>
                Please wait while we fetch our
                latest menu.
              </p>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="empty-state">
              <h3>Unable to load menu</h3>

              <p>{error}</p>

              <button
                className="btn btn-primary"
                onClick={() =>
                  window.location.reload()
                }
              >
                Try Again
              </button>
            </div>
          )}

          {/* Menu */}
          {!loading &&
            !error &&
            (filtered.length ? (
              <div className="food-grid">
                {filtered.map((item) => (
                  <FoodCard
                    key={item.id}
                    item={item}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <h3>No items found</h3>

                <p>
                  Try another search or category.
                </p>
              </div>
            ))}
        </div>
      </section>
    </main>
  );
}