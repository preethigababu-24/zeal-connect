
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./StudentGuestLectures.css";

const SERVER_URL = (
  import.meta.env.VITE_API_URL?.replace(/\/+$/, "") ||
  "https://zeal-connect-api.onrender.com"
).replace(/\/+$/, "");

const API_URL = `${SERVER_URL}/api/guest-lectures`;

function StudentGuestLectures() {
  const navigate = useNavigate();

  const [guestLectures, setGuestLectures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchGuestLectures = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(API_URL, {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(
            `Failed to fetch guest lectures (HTTP ${response.status})`
          );
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Unexpected response from the server.");
        }

        setGuestLectures(data);
      } catch (err) {
        if (err.name === "AbortError") return;

        console.error("Guest lectures loading failed:", err);

        setError(
          "Unable to load guest lectures. Please check your connection and try again."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchGuestLectures();

    return () => controller.abort();
  }, []);

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "N/A";
    }

    return parsedDate.toLocaleDateString("en-GB");
  };

  return (
    <div className="student-guest-lectures">
      <header className="guest-header">
        <button
          type="button"
          className="back-button"
          onClick={() => navigate("/student")}
        >
          ← Back
        </button>

        <div>
          <h1>Guest Lectures</h1>
          <p>
            Explore guest lectures and sessions organized by
            the MCA Department.
          </p>
        </div>
      </header>

      <main className="guest-main">
        {loading && (
          <div className="guest-message" role="status">
            Loading guest lectures...
          </div>
        )}

        {!loading && error && (
          <div className="guest-message error" role="alert">
            <p>{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && guestLectures.length === 0 && (
          <div className="guest-message">
            No guest lectures available at the moment.
          </div>
        )}

        {!loading && !error && guestLectures.length > 0 && (
          <div className="guest-lecture-grid">
            {guestLectures.map((lecture) => (
              <article
                className="student-lecture-card"
                key={lecture._id}
              >
                <div className="student-lecture-top">
                  {lecture.image && (
                    <div className="student-lecture-image-container">
                      <img
                        src={
                          lecture.image.startsWith("http")
                            ? lecture.image
                            : `${SERVER_URL}${lecture.image.startsWith("/") ? "" : "/"}${lecture.image}`
                        }
                        alt={lecture.resourcePerson || "Guest speaker"}
                        className="student-lecture-image"
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    </div>
                  )}

                  <div className="student-lecture-heading">
                    <span className="lecture-label">
                      GUEST LECTURE
                    </span>

                    <h2>{lecture.resourcePerson || "Guest Speaker"}</h2>

                    {lecture.designation && (
                      <p className="lecture-designation">
                        {lecture.designation}
                      </p>
                    )}
                  </div>
                </div>

                <div className="lecture-topic">
                  <span>TOPIC</span>
                  <h3>{lecture.topic || "N/A"}</h3>
                </div>

                <div className="lecture-meta">
                  <div className="lecture-meta-item">
                    <span className="lecture-meta-label">
                      Date
                    </span>
                    <strong>{formatDate(lecture.date)}</strong>
                  </div>

                  <div className="lecture-meta-item">
                    <span className="lecture-meta-label">
                      Time
                    </span>
                    <strong>{lecture.time || "N/A"}</strong>
                  </div>

                  <div className="lecture-meta-item">
                    <span className="lecture-meta-label">
                      Venue
                    </span>
                    <strong>{lecture.venue || "N/A"}</strong>
                  </div>
                </div>

                <div className="lecture-contact-details">
                  {lecture.officialAddress && (
                    <p>
                      <span>Address</span>
                      <strong>{lecture.officialAddress}</strong>
                    </p>
                  )}

                  {lecture.contactNo && (
                    <p>
                      <span>Contact</span>
                      <strong>{lecture.contactNo}</strong>
                    </p>
                  )}

                  {lecture.mailId && (
                    <p>
                      <span>Email</span>
                      <strong>{lecture.mailId}</strong>
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default StudentGuestLectures;
