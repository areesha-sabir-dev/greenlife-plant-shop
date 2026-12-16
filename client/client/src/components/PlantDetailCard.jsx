import { useState } from "react";
import { Link } from "react-router-dom";
import api, { errorMessage, imageUrl } from "../api";
import { toast } from "../toast";

// One plant's full details (photo, price, description, care, Add to Cart).
// Used on a single plant's page and, repeated, on the all-plants details page.
// `Heading` is h1 on a plant's own page and h2 in the list; `linkToPage` turns the
// name into a link to that plant's own page.
function PlantDetailCard({ plant, Heading = "h1", linkToPage = false }) {
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const handleAddToCart = async () => {
    setAdding(true);
    try {
      await api.post("/cart", { plantId: plant._id, quantity: 1 });
      setAdded(true);
    } catch (err) {
      toast.error(errorMessage(err, "Failed to add to cart"));
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="plant-card">
      <img
        src={imageUrl(plant.image)}
        alt={plant.name}
        className="plant-details-image"
        loading={linkToPage ? "lazy" : undefined}
      />
      <div className="plant-info">
        <Heading className="plant-detail-name">
          {linkToPage ? <Link to={`/plant/${plant._id}`}>{plant.name}</Link> : plant.name}
        </Heading>
        <p className="plant-detail-price">Price: Rs {plant.price}</p>
        {plant.description && <p className="plant-extra">{plant.description}</p>}
        {plant.care && (
          <p className="plant-extra">
            <strong>Care:</strong> {plant.care}
          </p>
        )}
        <button className="add-to-cart-btn" onClick={handleAddToCart} disabled={adding}>
          {adding ? "Adding..." : added ? "Add another" : "Add to Cart"}
        </button>
        {added && (
          <p className="plant-extra">
            Added to your cart. <Link to="/cart">Go to cart</Link>
          </p>
        )}
      </div>
    </div>
  );
}

export default PlantDetailCard;
