import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import api, { errorMessage } from "../api";

// "/details": used by the navbar's Plant Details link before any plant has been
// opened. Sends the visitor to the first plant's detail page.
function FirstPlantRedirect() {
  const [target, setTarget] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/plants")
      .then((res) => setTarget(res.data.length ? `/plant/${res.data[0]._id}` : "/plant"))
      .catch((err) => setError(errorMessage(err, "Failed to load plants")));
  }, []);

  if (target) return <Navigate to={target} replace />;
  return <p className="status-text">{error || "Loading..."}</p>;
}

export default FirstPlantRedirect;
