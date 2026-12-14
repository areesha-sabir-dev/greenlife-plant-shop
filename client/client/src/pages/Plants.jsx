import { useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import PlantCard from "../components/PlantCard";

function Plants() {
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/plants")
      .then((res) => setPlants(res.data))
      .catch((err) => setError(errorMessage(err, "Failed to load plants")))
      .finally(() => setLoading(false));
  }, []);

  const status = loading ? "Loading plants..." : error || (plants.length === 0 ? "No plants yet." : "");

  return (
    <div className="plants-page">
      <h1 className="plants-title">Plants</h1>
      {status ? (
        <p className="status-text">{status}</p>
      ) : (
        <div className="plants-grid">
          {plants.map((plant) => (
            <PlantCard key={plant._id} plant={plant} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Plants;
