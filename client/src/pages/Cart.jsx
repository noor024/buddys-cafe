import { Link } from "react-router-dom";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";

export default function Cart() {
  const { cart, addToCart, decrease, removeFromCart, subtotal } = useCart();
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + tax;

  if (!cart.length) {
    return <main className="section"><div className="container empty-state cart-empty"><ShoppingBag size={56} /><h2>Your cart is empty</h2><p>Add something delicious from the menu.</p><Link to="/menu" className="btn btn-dark">Explore Menu</Link></div></main>;
  }

  return (
    <main className="section"><div className="container cart-layout">
      <div>
        <div className="section-title left"><span className="eyebrow">YOUR ORDER</span><h2>Shopping Cart</h2></div>
        <div className="cart-list">
          {cart.map(item => (
            <div className="cart-row" key={item.id}>
              <img src={item.image} alt={item.name} />
              <div className="cart-info"><h3>{item.name}</h3><p>₹{item.price} each</p></div>
              <div className="qty"><button onClick={() => decrease(item.id)}><Minus size={15}/></button><b>{item.quantity}</b><button onClick={() => addToCart(item)}><Plus size={15}/></button></div>
              <strong>₹{item.price * item.quantity}</strong>
              <button className="icon-btn danger" onClick={() => removeFromCart(item.id)}><Trash2 size={18}/></button>
            </div>
          ))}
        </div>
      </div>

      <aside className="summary">
        <h3>Order Summary</h3>
        <div><span>Subtotal</span><b>₹{subtotal}</b></div>
        <div><span>Tax (5%)</span><b>₹{tax}</b></div>
        <hr />
        <div className="total"><span>Total</span><b>₹{total}</b></div>
        <Link to="/checkout" className="btn btn-dark full-btn">Proceed to Checkout</Link>
      </aside>
    </div></main>
  );
}