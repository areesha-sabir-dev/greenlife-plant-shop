import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { errorMessage } from "../api";
import { toast } from "../toast";

function Checkout() {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  useEffect(() => {
    api
      .get("/cart")
      .then((res) => setCartItems(res.data))
      .catch((err) => setError(errorMessage(err, "Failed to load cart")))
      .finally(() => setLoading(false));
  }, []);

  // Shown here for convenience; the server recalculates the total when the order is placed.
  const totalPrice = cartItems.reduce((total, item) => total + item.price * item.quantity, 0);

  // Every cart change returns the updated cart from the server, so the table always matches it.
  const run = async (request, fallback) => {
    setBusy(true);
    try {
      const res = await request();
      setCartItems(res.data);
    } catch (err) {
      toast.error(errorMessage(err, fallback));
    } finally {
      setBusy(false);
    }
  };

  const changeQuantity = (item, delta) => {
    const quantity = item.quantity + delta;
    if (quantity < 1 || quantity > 99) return;
    run(() => api.patch(`/cart/${item._id}`, { quantity }), "Failed to update quantity");
  };

  const removeItem = (id) => run(() => api.delete(`/cart/${id}`), "Failed to remove item");

  const placeOrder = async () => {
    setBusy(true);
    try {
      const res = await api.post("/orders");
      setPlacedOrder(res.data.order);
      setCartItems([]);
    } catch (err) {
      toast.error(errorMessage(err, "Failed to place order"));
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <p className="status-text">Loading cart...</p>;
  if (error) return <p className="status-text">{error}</p>;

  if (placedOrder) {
    return (
      <div className="checkout-page">
        <h1>Thank you!</h1>
        <p>Your order of Rs {placedOrder.totalPrice} has been placed.</p>
        <button className="place-order-btn" onClick={() => navigate("/plant")}>
          Keep shopping
        </button>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <h1>Checkout</h1>

      {cartItems.length === 0 ? (
        <p>Your cart is empty</p>
      ) : (
        <>
          <table className="checkout-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Price (Rs)</th>
                <th>Quantity</th>
                <th>Total (Rs)</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {cartItems.map((item) => (
                <tr key={item._id}>
                  <td>{item.name}</td>
                  <td>{item.price}</td>
                  <td>{item.quantity}</td>
                  <td>{item.price * item.quantity}</td>
                  <td>
                    <button className="qty-btn" disabled={busy || item.quantity >= 99} onClick={() => changeQuantity(item, 1)}>+</button>
                    <button className="qty-btn" disabled={busy || item.quantity <= 1} onClick={() => changeQuantity(item, -1)}>-</button>
                    <button className="remove-btn" disabled={busy} onClick={() => removeItem(item._id)}>Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2 className="grand-total">Grand Total: Rs {totalPrice}</h2>
          <button className="place-order-btn" disabled={busy} onClick={placeOrder}>
            {busy ? "Please wait..." : "Place Order"}
          </button>
        </>
      )}
    </div>
  );
}

export default Checkout;
