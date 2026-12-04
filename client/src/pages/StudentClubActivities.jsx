
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import "./StudentClubActivities.css";

// Club Head Photos
import heena from "../assets/heena.jpg";
import harini from "../assets/rj-harini.jpg";
import harithra from "../assets/harithra.jpg";
import nivetha from "../assets/nivetha.jpg";
import vishali from "../assets/viswa.jpg";
import dhivana from "../assets/dhivana.jpg";
import indhuPriya from "../assets/indhu-priya.jpg";

// Local backend API
const API_URL = "http://localhost:5000/api/clubs";

function StudentClubActivities() {
  const navigate = useNavigate();

  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Club head photos
  const coordinatorPhotos = {
    "Coding Club": heena,
    "Quiz Club": harini,
    "Web Designing": harithra,
    "Dance and Music": nivetha,
    "Fine Arts": vishali,
    "Personality Grooming": dhivana,
    "Fun Games": indhuPriya,
  };

  // Fetch clubs from backend
  const fetchClubs = async (signal) => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL, {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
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
        err.message ||
          "Unable to connect to the server. Please check your backend."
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

    return () => {
      controller.abort();
    };
  }, []);

  // Retry fetching clubs
  const handleRetry = () => {
    const controller = new AbortController();
    fetchClubs(controller.signal);
  };

  return (
    <div className="student-club-page">
      {/* Page Header */}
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
          Explore the clubs and their upcoming events, past activities,
          and activity photos.
        </p>
      </div>

      {/* Loading */}
      {loading && (
        <div className="club-status" role="status">
          Loading clubs...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="club-status error" role="alert">
          <p>{error}</p>

          <button
            type="button"
            onClick={handleRetry}
          >
            Try Again
          </button>
        </div>
      )}

      {/* No clubs */}
      {!loading && !error && clubs.length === 0 && (
        <div className="club-status">
          No clubs available.
        </div>
      )}

      {/* Club Cards */}
      {!loading && !error && clubs.length > 0 && (
        <div className="clubs-grid">
          {clubs.map((club) => (
            <div
              className="club-card"
              key={club._id || club.id || club.name}
            >
              <div className="club-image-container">
                {coordinatorPhotos[club.name] ? (
                  <img
                    src={coordinatorPhotos[club.name]}
                    alt={`${club.coordinator || club.name} - Club Head`}
                    className={`club-image ${
                      club.name === "Coding Club" ||
                      club.name === "Quiz Club"
                        ? "club-image-portrait"
                        : ""
                    }`}
                  />
                ) : (
                  <div className="club-image-placeholder">
                    {club.name}
                  </div>
                )}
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
                  onClick={() =>
                    navigate(`/student/club/${club._id}`)
                  }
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
