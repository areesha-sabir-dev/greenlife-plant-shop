import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { errorMessage, imageUrl } from "../api";

function PlantsDetail() {
  const { id } = useParams();
  const [plant, setPlant] = useState(null);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setPlant(null);
    setError("");
    setAdded(false);
    api
      .get(`/plants/${id}`)
      .then((res) => setPlant(res.data))
      .catch((err) => setError(errorMessage(err, "Failed to load plant")));
  }, [id]);

  const handleAddToCart = async () => {
    setAdding(true);
    try {
      await api.post("/cart", { plantId: plant._id, quantity: 1 });
      setAdded(true);
    } catch (err) {
      alert(errorMessage(err, "Failed to add to cart"));
    } finally {
      setAdding(false);
    }
  };

  // Back link and "Plants › name" trail, shown above the plant (and while it loads).
  const trail = (
    <div className="details-bar">
      <Link to="/plant" className="back-btn">← Back to Plants</Link>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/plant">Plants</Link>
        <span aria-hidden="true"> › </span>
        <span aria-current="page">{plant?.name || (error ? "Not found" : "Loading...")}</span>
      </nav>
    </div>
  );

  if (error || !plant) {
    return (
      <div className="plant-details-page">
        {trail}
        <p className="plant-loading">{error || "Loading..."}</p>
      </div>
    );
  }

  return (
    <div className="plant-details-page">
      {trail}
      <div className="plant-card">
        <img src={imageUrl(plant.image)} alt={plant.name} className="plant-details-image" />
        <div className="plant-info">
          <h1>{plant.name}</h1>
          <p>Price: Rs {plant.price}</p>
          {plant.description && <p className="plant-extra">{plant.description}</p>}
          {plant.care && <p className="plant-extra"><strong>Care:</strong> {plant.care}</p>}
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
    </div>
  );
}

export default PlantsDetail;
