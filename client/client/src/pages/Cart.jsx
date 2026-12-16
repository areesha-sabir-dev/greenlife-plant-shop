import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api, { errorMessage, imageUrl } from "../api";
import { toast } from "../toast";

function Cart() {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/cart")
      .then((res) => setCartItems(res.data))
      .catch((err) => setError(errorMessage(err, "Failed to load cart")))
      .finally(() => setLoading(false));
  }, []);

  const cartRemove = async (id) => {
    try {
      const res = await api.delete(`/cart/${id}`);
      setCartItems(res.data);
    } catch (err) {
      toast.error(errorMessage(err, "Failed to remove item"));
    }
  };

  const totalPrice = cartItems.reduce((total, item) => total + item.price * item.quantity, 0);

  if (loading) return <p className="status-text">Loading cart...</p>;
  if (error) return <p className="status-text">{error}</p>;

  return (
    <div className="cart-page">
      <h1>My Cart</h1>
      {cartItems.length === 0 ? (
        <p className="empty-cart">Cart is empty</p>
      ) : (
        <>
          {cartItems.map((item) => (
            <div className="cart-item" key={item._id}>
              <img src={imageUrl(item.image)} alt={item.name} />
              <div className="cart-info">
                <h3>{item.name}</h3>
                <p>Rs {item.price}</p>
                <p>Quantity: {item.quantity}</p>
              </div>
              <button className="remove-btn" onClick={() => cartRemove(item._id)}>
                Remove
              </button>
            </div>
          ))}
          <div className="cart-total">
            <h2>Total: Rs {totalPrice}</h2>
            <button onClick={() => navigate("/checkout")} className="checkout-btn">
              Checkout
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default Cart;
