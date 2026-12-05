import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import "./StudentClubActivities.css";

const API_URL =
  import.meta.env.VITE_API_URL || 
  (import.meta.env.DEV
    ? "http://localhost:5000/api/clubs"
    : "https://zeal-connect-api.onrender.com/api/clubs");

function StudentClubActivities() {
  const navigate = useNavigate();

  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchClubs = async (signal) => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL, {
        method: "GET",
        headers: { Accept: "application/json" },
        signal,
      });

      if (!response.ok) {
        throw new Error(
          `Unable to fetch clubs. Server returned ${response.status}.`
        );
      }

      const data = await response.json();

      const clubList = Array.isArray(data)
        ? data
        : Array.isArray(data.clubs)
          ? data.clubs
          : null;

      if (!clubList) {
        throw new Error("Invalid response received from the clubs API.");
      }

      setClubs(clubList);
    } catch (err) {
      if (err.name === "AbortError") return;

      console.error("Fetch Clubs Error:", err);
      setError(
        err.message || "Unable to connect to the server."
      );
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchClubs(controller.signal);

    return () => controller.abort();
  }, []);

  const handleRetry = () => {
    fetchClubs();
  };

  return (
    <div className="student-club-page">
      <div className="club-page-header">
        <button
          type="button"
          className="club-back-btn"
          onClick={() => navigate("/student")}
        >
          ← Back
        </button>

        <h1>Club Activities</h1>

        <p>
          Explore the clubs, their upcoming events and past activities.
        </p>
      </div>

      {loading && (
        <div className="club-status" role="status">
          Loading clubs...
        </div>
      )}

      {!loading && error && (
        <div className="club-status error" role="alert">
          <p>{error}</p>
          <button type="button" onClick={handleRetry}>
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && clubs.length === 0 && (
        <div className="club-status">No clubs available.</div>
      )}

      {!loading && !error && clubs.length > 0 && (
        <div className="clubs-grid">
          {clubs.map((club) => (
            <div
              className="club-card"
              key={club._id || club.id || club.name}
            >
              <div className="club-image-container">
                <div className="club-image-placeholder">
                  {club.name}
                </div>
              </div>

              <div className="club-card-content">
                <h2>{club.name}</h2>

                <p className="club-coordinator">
                  Coordinator:{" "}
                  <strong>
                    {club.coordinator || "Not assigned"}
                  </strong>
                </p>

                <button
                  type="button"
                  className="view-club-btn"
                  onClick={() => navigate(`/student/club/${club._id}`)}
                  disabled={!club._id}
                >
                  VIEW CLUB
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default StudentClubActivities;