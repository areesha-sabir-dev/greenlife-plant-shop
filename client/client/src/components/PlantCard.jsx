import { Link } from "react-router-dom";
import { imageUrl } from "../api";

function PlantCard({ plant }) {
  return (
    <Link to={`/plant/${plant._id}`} className="plant-link">
      <div className="plant-card">
        <img src={imageUrl(plant.image)} alt={plant.name} className="plant-image" />
        <h1 className="plant-name">{plant.name}</h1>
        <h2 className="plant-price">Price: Rs {plant.price}</h2>
        <span className="plant-btn">View Details</span>
      </div>
    </Link>
  );
}

export default PlantCard;
