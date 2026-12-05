
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ClubActivities.css";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV
    ? "http://localhost:5000"
    : "https://zeal-connect-api.onrender.com");

function ClubActivities() {
  const navigate = useNavigate();

  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  // Edit coordinator form
  const [showEditForm, setShowEditForm] = useState(false);
  const [selectedClub, setSelectedClub] = useState(null);
  const [coordinatorName, setCoordinatorName] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  // Fetch clubs
  const fetchClubs = async () => {
    try {
      setLoading(true);
      setMessage("");

      const response = await fetch(`${API_BASE_URL}/api/clubs`);
      const contentType = response.headers.get("content-type") || "";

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

  useEffect(() => {
    fetchClubs();
  }, []);

  // Edit coordinator
  const handleEdit = (club) => {
    setSelectedClub(club);
    setCoordinatorName(club.coordinator || "");
    setSelectedImage(null);

    // Do not display previously saved photos in the edit form
    setImagePreview("");
    setShowEditForm(true);
    setMessage("");
  };

  // Close edit form
  const handleCloseEdit = () => {
    setShowEditForm(false);
    setSelectedClub(null);
    setCoordinatorName("");
    setSelectedImage(null);
    setImagePreview("");
  };

  // Optional coordinator photo upload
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

  // Save coordinator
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
            club._id === selectedClub._id ? data.club : club
          )
        );
      } else {
        await fetchClubs();
      }

      alert("Coordinator updated successfully.");
      handleCloseEdit();
    } catch (error) {
      console.error("Update Coordinator Error:", error);
      alert(error.message || "Unable to update coordinator.");
    }
  };

  // Open manage activities
  const handleManageActivities = (clubId) => {
    navigate(`/club-activities/${clubId}`);
  };

  return (
    <div className="admin-club-page">
      {/* Header */}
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

      {/* Loading */}
      {loading && (
        <div className="admin-club-status">
          Loading clubs...
        </div>
      )}

      {/* Error */}
      {message && !loading && (
        <div className="admin-club-status error" role="alert">
          {message}
          <button type="button" onClick={fetchClubs}>
            Try Again
          </button>
        </div>
      )}

      {/* Club cards — no photos displayed */}
      {!loading && !message && clubs.length > 0 && (
        <div className="admin-clubs-grid">
          {clubs.map((club) => (
            <div className="admin-club-card" key={club._id}>
              {/* Neutral club placeholder */}
              <div className="admin-club-image">
                <div className="admin-club-image-placeholder">
                  {club.name}
                </div>
              </div>

              {/* Club content */}
              <div className="admin-club-content">
                <h2>{club.name}</h2>

                <p>
                  Coordinator:
                  <strong>
                    {" "}
                    {club.coordinator || "Not assigned"}
                  </strong>
                </p>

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
          ))}
        </div>
      )}

      {/* No clubs */}
      {!loading && !message && clubs.length === 0 && (
        <div className="admin-club-status">
          No clubs available.
        </div>
      )}

      {/* Edit coordinator modal */}
      {showEditForm && selectedClub && (
        <div className="club-modal-overlay">
          <div className="club-edit-modal">
            {/* Modal header */}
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

            {/* Edit form */}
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

              {/* Optional coordinator photo upload */}
              <div className="club-form-group">
                <label htmlFor="coordinatorImage">
                  Coordinator / Head Photo (Optional)
                </label>

                <input
                  id="coordinatorImage"
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp"
                  onChange={handleImageChange}
                />
              </div>

              {/* Preview only for a newly selected image */}
              <div className="edit-photo-preview">
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Selected coordinator preview"
                  />
                ) : (
                  <span>No photo selected</span>
                )}
              </div>

              <p className="club-photo-help">
                Optional: JPG, JPEG, PNG or WEBP · Maximum 5 MB
              </p>

              {/* Modal buttons */}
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
