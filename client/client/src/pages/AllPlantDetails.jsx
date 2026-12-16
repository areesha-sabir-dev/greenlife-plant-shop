import { useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import PlantDetailCard from "../components/PlantDetailCard";

// "/details" (the navbar's Plant Details link): full details of every plant.
// A single plant's details are at /plant/:id (the "View Details" button).
function AllPlantDetails() {
  const [plants, setPlants] = useState(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    api
      .get("/plants")
      .then((res) => setPlants(res.data))
      .catch((err) => setError(errorMessage(err, "Failed to load plants")));
  }, []);

  const query = search.trim().toLowerCase();
  const shown = (plants || []).filter(
    (p) => !query || p.name.toLowerCase().includes(query) || p.description?.toLowerCase().includes(query)
  );

  return (
    <div className="plant-details-page all-details-page">
      <h1 className="plants-title">Plant Details</h1>

      {plants && (
        <div className="details-search">
          <input
            type="search"
            placeholder="Search plants by name..."
            aria-label="Search plants"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <span>
            {shown.length} of {plants.length} plants
          </span>
        </div>
      )}

      {error ? (
        <p className="plant-loading">{error}</p>
      ) : !plants ? (
        <p className="plant-loading">Loading...</p>
      ) : shown.length === 0 ? (
        <p className="plant-loading">No plants match "{search}".</p>
      ) : (
        <div className="all-details-list">
          {shown.map((plant) => (
            <PlantDetailCard key={plant._id} plant={plant} Heading="h2" linkToPage />
          ))}
        </div>
      )}
    </div>
  );
}

export default AllPlantDetails;
