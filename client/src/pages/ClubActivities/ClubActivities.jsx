
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import heena from "../../assets/heena.jpg";
import harini from "../../assets/rj-harini.jpg";
import harithra from "../../assets/harithra.jpg";
import nivetha from "../../assets/nivetha.jpg";
import vishali from "../../assets/viswa.jpg";
import dhivana from "../../assets/dhivana.jpg";
import indhuPriya from "../../assets/indhu-priya.jpg";

import "./ClubActivities.css";

const API_BASE_URL = "http://localhost:5000";

function ClubActivities() {
  const navigate = useNavigate();

  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  // EDIT COORDINATOR FORM
  const [showEditForm, setShowEditForm] = useState(false);
  const [selectedClub, setSelectedClub] = useState(null);
  const [coordinatorName, setCoordinatorName] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  // DEFAULT COORDINATOR PHOTOS
  const coordinatorPhotos = {
    "Coding Club": heena,
    "Quiz Club": harini,
    "Web Designing": harithra,
    "Dance and Music": nivetha,
    "Fine Arts": vishali,
    "Personality Grooming": dhivana,
    "Fun Games": indhuPriya,
  };

  // FETCH CLUBS
  const fetchClubs = async () => {
    try {
      setLoading(true);
      setMessage("");

      const response = await fetch(
        `${API_BASE_URL}/api/clubs`
      );

      const contentType =
        response.headers.get("content-type") || "";

      if (!contentType.includes("application/json")) {
        throw new Error("Server returned an invalid response.");
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch clubs.");
      }

      if (!Array.isArray(data)) {
        throw new Error("Invalid clubs response received.");
      }

      setClubs(data);
    } catch (error) {
      console.error("Club Fetch Error:", error);
      setMessage("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  // LOAD CLUBS
  useEffect(() => {
    fetchClubs();
  }, []);

  // EDIT COORDINATOR
  const handleEdit = (club) => {
    setSelectedClub(club);
    setCoordinatorName(club.coordinator || "");
    setSelectedImage(null);

    if (
      club.coordinatorImage &&
      club.coordinatorImage.startsWith("/uploads/")
    ) {
      setImagePreview(
        `${API_BASE_URL}${club.coordinatorImage}`
      );
    } else {
      setImagePreview(
        coordinatorPhotos[club.name] || ""
      );
    }

    setShowEditForm(true);
    setMessage("");
  };

  // CLOSE EDIT FORM
  const handleCloseEdit = () => {
    setShowEditForm(false);
    setSelectedClub(null);
    setCoordinatorName("");
    setSelectedImage(null);
    setImagePreview("");
  };

  // SELECT COORDINATOR PHOTO
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      alert("Please select a JPG, JPEG, PNG or WEBP image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // SAVE COORDINATOR
  const handleSaveCoordinator = async (e) => {
    e.preventDefault();

    if (!coordinatorName.trim()) {
      alert("Please enter coordinator name.");
      return;
    }

    if (!selectedClub) return;

    try {
      const formData = new FormData();

      formData.append("coordinator", coordinatorName.trim());

      if (selectedImage) {
        formData.append("coordinatorImage", selectedImage);
      }

      const response = await fetch(
        `${API_BASE_URL}/api/clubs/${selectedClub._id}`,
        {
          method: "PUT",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to update coordinator."
        );
      }

      if (data.club) {
        setClubs((previousClubs) =>
          previousClubs.map((club) =>
            club._id === selectedClub._id
              ? data.club
              : club
          )
        );
      } else {
        await fetchClubs();
      }

      alert("Coordinator updated successfully.");
      handleCloseEdit();
    } catch (error) {
      console.error("Update Coordinator Error:", error);

      alert(
        error.message || "Unable to update coordinator."
      );
    }
  };

  // OPEN MANAGE ACTIVITIES
  const handleManageActivities = (clubId) => {
    navigate(`/club-activities/${clubId}`);
  };

  // PAGE
  return (
    <div className="admin-club-page">
      {/* HEADER */}
      <div className="admin-club-header">
        <button
          type="button"
          className="admin-club-back"
          onClick={() => navigate("/admin")}
        >
          ← Back to Dashboard
        </button>

        <div>
          <h1>Club Activities Management</h1>
          <p>
            Manage department clubs, coordinators, events,
            activities and photos.
          </p>
        </div>
      </div>

      {/* LOADING */}
      {loading && (
        <div className="admin-club-status">
          Loading clubs...
        </div>
      )}

      {/* ERROR */}
      {message && !loading && (
        <div className="admin-club-status error" role="alert">
          {message}

          <button type="button" onClick={fetchClubs}>
            Try Again
          </button>
        </div>
      )}

      {/* CLUB CARDS */}
      {!loading && !message && clubs.length > 0 && (
        <div className="admin-clubs-grid">
          {clubs.map((club) => {
            let coordinatorImage = "";

            if (
              club.coordinatorImage &&
              club.coordinatorImage.startsWith("/uploads/")
            ) {
              coordinatorImage =
                `${API_BASE_URL}${club.coordinatorImage}`;
            } else {
              coordinatorImage =
                coordinatorPhotos[club.name] || "";
            }

            return (
              <div className="admin-club-card" key={club._id}>
                {/* COORDINATOR IMAGE */}
                <div className="admin-club-image">
                  {coordinatorImage ? (
                    <img
                      src={coordinatorImage}
                      alt={club.coordinator || club.name}
                    />
                  ) : (
                    <div className="admin-club-image-placeholder">
                      {club.name}
                    </div>
                  )}
                </div>

                {/* CLUB CONTENT */}
                <div className="admin-club-content">
                  <h2>{club.name}</h2>

                  <p>
                    Coordinator:
                    <strong>
                      {" "}
                      {club.coordinator || "Not assigned"}
                    </strong>
                  </p>

                  {/* BUTTONS */}
                  <div className="admin-club-buttons">
                    <button
                      type="button"
                      className="edit-club-btn"
                      onClick={() => handleEdit(club)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="manage-club-btn"
                      onClick={() =>
                        handleManageActivities(club._id)
                      }
                    >
                      Manage Activities
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* NO CLUBS */}
      {!loading && !message && clubs.length === 0 && (
        <div className="admin-club-status">
          No clubs available.
        </div>
      )}

      {/* EDIT COORDINATOR MODAL */}
      {showEditForm && selectedClub && (
        <div className="club-modal-overlay">
          <div className="club-edit-modal">
            {/* MODAL HEADER */}
            <div className="club-modal-header">
              <div>
                <h2>Change Coordinator</h2>
                <p>{selectedClub.name}</p>
              </div>

              <button
                type="button"
                className="club-modal-close"
                onClick={handleCloseEdit}
              >
                ×
              </button>
            </div>

            {/* EDIT FORM */}
            <form onSubmit={handleSaveCoordinator}>
              <div className="club-form-group">
                <label htmlFor="coordinatorName">
                  Coordinator / Head Name
                </label>

                <input
                  id="coordinatorName"
                  type="text"
                  value={coordinatorName}
                  onChange={(e) =>
                    setCoordinatorName(e.target.value)
                  }
                  placeholder="Enter new head name"
                  required
                />
              </div>

              {/* COORDINATOR PHOTO */}
              <div className="club-form-group">
                <label htmlFor="coordinatorImage">
                  Coordinator / Head Photo
                </label>

                <input
                  id="coordinatorImage"
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp"
                  onChange={handleImageChange}
                />
              </div>

              {/* PHOTO PREVIEW */}
              <div className="edit-photo-preview">
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Coordinator Preview"
                  />
                ) : (
                  <span>No photo selected</span>
                )}
              </div>

              <p className="club-photo-help">
                JPG, JPEG, PNG or WEBP · Maximum 5 MB
              </p>

              {/* MODAL BUTTONS */}
              <div className="club-modal-actions">
                <button
                  type="button"
                  className="cancel-edit-btn"
                  onClick={handleCloseEdit}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-edit-btn"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ClubActivities;
