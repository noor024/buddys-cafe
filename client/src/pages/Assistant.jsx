import { Bot, Send, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { useCart } from "../context/CartContext";
import { apiRequest } from "../api/api";

export default function Assistant() {
  const { addToCart } = useCart();
  const [menuItems, setMenuItems] = useState([]);
  const [menuError, setMenuError] = useState("");
  const [messages, setMessages] = useState([{ role: "ai", text: "Hi! I'm the Buddy Cafe assistant 🤖 Tell me your budget or what you're craving." }]);
  const [input, setInput] = useState("");

  useEffect(() => {
    apiRequest("/menu?available=true")
      .then((data) => setMenuItems(data.menu || []))
      .catch((error) => {
        console.error("Failed to load assistant menu:", error);
        setMenuError("I couldn't load the menu just now. Please try again later.");
      });
  }, []);

  const ask = () => {
    const q = input.trim();
    if (!q) return;
    if (!menuItems.length) {
      setMessages(prev => [
        ...prev,
        { role: "user", text: q },
        { role: "ai", text: menuError || "The menu is still loading. Please try again in a moment." },
      ]);
      setInput("");
      return;
    }

    const budgetMatch = q.match(/₹?\s*(\d+)/);
    const budget = budgetMatch ? Number(budgetMatch[1]) : null;
    let suggestions = menuItems.slice(0, 2);
    if (budget) {
      const affordable = menuItems.filter(x => Number(x.price) <= budget).sort((a,b) => (b.rating || 0) - (a.rating || 0));
      suggestions = affordable.slice(0, 3);
    } else if (/coffee|cafe|drink/i.test(q)) {
      suggestions = menuItems.filter(x => ["Coffee", "Shakes"].includes(x.category)).slice(0, 3);
    } else if (/burger/i.test(q)) {
      suggestions = menuItems.filter(x => x.category === "Burger").slice(0, 3);
    }

    setMessages(prev => [
      ...prev,
      { role: "user", text: q },
      { role: "ai", text: budget ? `Here are some picks under ₹${budget}:` : "Here are a few picks from our current menu:" }
    ]);
    setInput("");

    setTimeout(() => {
      setMessages(prev => [...prev, { role: "suggestions", items: suggestions }]);
    }, 250);
  };

  return (
    <main className="section">
      <div className="container assistant-page">
        <div className="assistant-head"><div><span className="eyebrow">SMART CAFE ASSISTANT</span><h1>Buddy Cafe Assistant 🤖</h1><p>Get recommendations from the current cafe menu.</p></div><Sparkles size={42}/></div>

        <div className="chat-box">
          <div className="chat-messages">
            {messages.map((m, i) => (
              <div key={i} className={`message ${m.role}`}>
                {m.role === "ai" && <Bot size={17}/>}
                {m.role === "suggestions" ? (
                  <div className="suggestion-list">{m.items.map(item => <div className="suggestion" key={item.id}><img src={item.image} alt="" /><div><b>{item.name}</b><span>₹{item.price}{item.rating != null ? ` · ⭐ ${item.rating}` : ""}</span></div><button onClick={() => addToCart(item)}>Add</button></div>)}</div>
                ) : <span>{m.text}</span>}
              </div>
            ))}
          </div>
          <div className="chat-input"><input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && ask()} placeholder="e.g. Suggest something under ₹200" /><button onClick={ask}><Send size={18}/></button></div>
        </div>
      </div>
    </main>
  );
}