import { Plus, Star } from "lucide-react";
import { useCart } from "../context/CartContext";

export default function FoodCard({ item }) {
  const { addToCart } = useCart();

  return (
    <article className="food-card">
      <div className="food-image-wrap">
        <img src={item.image} alt={item.name} className="food-image" />
        {item.rating != null && (
          <span className="rating"><Star size={14} fill="currentColor" /> {item.rating}</span>
        )}
      </div>
      <div className="food-content">
        <span className="category-label">{item.category}</span>
        <h3>{item.name}</h3>
        <p>{item.description}</p>
        <div className="food-bottom">
          <strong>₹{item.price}</strong>
          <button className="add-btn" onClick={() => addToCart(item)}>
            <Plus size={18} /> Add
          </button>
        </div>
      </div>
    </article>
  );
}