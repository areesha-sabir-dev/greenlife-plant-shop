import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { errorMessage } from "../api";
import PlantDetailCard from "../components/PlantDetailCard";

function PlantsDetail() {
  const { id } = useParams();
  const [plant, setPlant] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setPlant(null);
    setError("");
    api
      .get(`/plants/${id}`)
      .then((res) => setPlant(res.data))
      .catch((err) => setError(errorMessage(err, "Failed to load plant")));
  }, [id]);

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
      {/* key: a fresh card (and Add to Cart state) for each plant */}
      <PlantDetailCard key={plant._id} plant={plant} />
    </div>
  );
}

export default PlantsDetail;
