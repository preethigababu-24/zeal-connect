
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import heenaImage from "../../assets/heena.jpg";
import rjHariniImage from "../../assets/rj-harini.jpg";
import harithraImage from "../../assets/harithra.jpg";
import nivethaImage from "../../assets/nivetha.jpg";
import viswaImage from "../../assets/viswa.jpg";
import dhivanaImage from "../../assets/dhivana.jpg";
import indhuPriyaImage from "../../assets/indhu-priya.jpg";

import "./StudentClubDetails.css";

const API_BASE_URL = "https://zeal-connect-api.onrender.com";

const coordinatorImages = {
  "heena.jpg": heenaImage,
  "rj-harini.jpg": rjHariniImage,
  "harithra.jpg": harithraImage,
  "nivetha.jpg": nivethaImage,
  "viswa.jpg": viswaImage,
  "dhivana.jpg": dhivanaImage,
  "indhu-priya.jpg": indhuPriyaImage,
};

function StudentClubDetails() {
  const navigate = useNavigate();
  const { clubId } = useParams();

  const [club, setClub] = useState(null);
  const [activities, setActivities] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const clubResponse = await fetch(
        `${API_BASE_URL}/api/clubs`
      );

      if (!clubResponse.ok) {
        throw new Error("Unable to fetch club details.");
      }

      const clubs = await clubResponse.json();

      const selectedClub = clubs.find(
        (item) => item._id === clubId
      );

      if (!selectedClub) {
        throw new Error("Club not found.");
      }

      setClub(selectedClub);

      const activityResponse = await fetch(
        `${API_BASE_URL}/api/club-activities/${clubId}`
      );

      if (!activityResponse.ok) {
        const activityData = await activityResponse.json();

        throw new Error(
          activityData.message ||
            "Unable to fetch club activities."
        );
      }

      const activityData = await activityResponse.json();
      setActivities(activityData);
    } catch (error) {
      console.error("Student Club Details Error:", error);

      setError(
        error.message || "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [clubId]);

  if (loading) {
    return (
      <div className="student-club-details-page">
        <div className="student-club-status">
          Loading club details...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="student-club-details-page">
        <div className="student-club-status error">
          {error}
        </div>

        <button
          className="student-details-back-btn"
          onClick={() =>
            navigate("/student/club-activities")
          }
        >
          ← Back to Clubs
        </button>
      </div>
    );
  }

  const coordinatorImage = club?.coordinatorImage
    ? coordinatorImages[
        club.coordinatorImage.split("/").pop()
      ]
    : null;

  return (
    <div className="student-club-details-page">
      <button
        className="student-details-back-btn"
        onClick={() =>
          navigate("/student/club-activities")
        }
      >
        ← Back to Clubs
      </button>

      {/* Club Banner */}
      <section className="student-club-banner">
        <div className="student-coordinator-photo">
          {club?.coordinatorImage?.startsWith("/uploads/") ? (
            <img
              src={`${API_BASE_URL}${club.coordinatorImage}`}
              alt={club.coordinator || club.name}
              onError={(event) => {
                if (coordinatorImage) {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = coordinatorImage;
                } else {
                  event.currentTarget.style.display = "none";
                }
              }}
            />
          ) : coordinatorImage ? (
            <img
              src={coordinatorImage}
              alt={club.coordinator || club.name}
            />
          ) : (
            <div className="student-coordinator-placeholder">
              👤
            </div>
          )}
        </div>

        <div className="student-club-banner-info">
          <span className="student-club-label">
            {club?.name}
          </span>

          <h1>{club?.name}</h1>
          <p>Club activities and events</p>

          <div className="student-coordinator-info">
            <span>♙ &nbsp; Club Coordinator</span>
            <h2>{club?.coordinator}</h2>
          </div>
        </div>

        <div
          className="student-club-decoration"
          aria-hidden="true"
        >
          {"</>"}
        </div>
      </section>

      {/* Events and Past Activities */}
      <div className="student-club-content-grid">
        <section className="student-details-section upcoming-section">
          <div className="student-section-heading">
            <span className="student-section-icon upcoming-icon">
              ▣
            </span>

            <div>
              <h2>Upcoming Events</h2>
              <p>Upcoming events organized by the club.</p>
            </div>
          </div>

          {!activities?.upcomingEvents?.length ? (
            <div className="student-empty-box">
              No upcoming events available.
            </div>
          ) : (
            <div className="student-event-list">
              {activities.upcomingEvents.map((event) => (
                <div
                  className="student-event-card"
                  key={event._id}
                >
                  <span className="event-icon">▣</span>
                  <span>{event.title}</span>
                  <span className="student-card-arrow">›</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="student-details-section past-section">
          <div className="student-section-heading">
            <span className="student-section-icon past-icon">
              ✓
            </span>

            <div>
              <h2>Past Activities</h2>
              <p>Activities previously conducted by the club.</p>
            </div>
          </div>

          {!activities?.pastActivities?.length ? (
            <div className="student-empty-box">
              No past activities available.
            </div>
          ) : (
            <div className="student-activity-list">
              {activities.pastActivities.map((activity) => (
                <div
                  className="student-activity-card"
                  key={activity._id}
                >
                  <span className="activity-icon">✓</span>
                  <span>{activity.activityName}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Activity Photos */}
      <section className="student-details-section student-photos-section">
        <div className="student-section-heading">
          <span className="student-section-icon photos-icon">
            ▧
          </span>

          <div>
            <h2>Activity Photos</h2>
            <p>Photos from club activities and events.</p>
          </div>
        </div>

        {!activities?.activityPhotos?.length ? (
          <div className="student-empty-box">
            No activity photos available.
          </div>
        ) : (
          <div className="student-photo-grid">
            {activities.activityPhotos.map((photo, index) => (
              <div
                className="student-photo-card"
                key={`${photo}-${index}`}
              >
                <img
                  src={`${API_BASE_URL}${photo}`}
                  alt={`Club Activity ${index + 1}`}
                  loading="lazy"
                />

                <p>Club Activity {index + 1}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default StudentClubDetails;
