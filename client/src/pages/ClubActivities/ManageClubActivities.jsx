
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import "./ManageClubActivities.css";

const API_BASE_URL = "http://localhost:5000";

function ManageClubActivities() {
  const navigate = useNavigate();
  const { clubId } = useParams();

  const [club, setClub] = useState(null);
  const [activities, setActivities] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [eventTitle, setEventTitle] = useState("");
  const [editingEventId, setEditingEventId] = useState(null);

  const [activityName, setActivityName] = useState("");
  const [editingActivityId, setEditingActivityId] = useState(null);

  const [selectedPhoto, setSelectedPhoto] = useState(null);

  // FETCH CLUB + ACTIVITIES
  const fetchData = async () => {
    try {
      setLoading(true);
      setMessage("");

      const clubResponse = await fetch(
        `${API_BASE_URL}/api/clubs`
      );

      const clubs = await clubResponse.json();

      if (!clubResponse.ok) {
        throw new Error("Unable to fetch clubs.");
      }

      const currentClub = clubs.find(
        (item) => item._id === clubId
      );

      if (!currentClub) {
        throw new Error("Club not found.");
      }

      setClub(currentClub);

      const activityResponse = await fetch(
        `${API_BASE_URL}/api/club-activities/${clubId}`
      );

      const activityData = await activityResponse.json();

      if (!activityResponse.ok) {
        throw new Error(
          activityData.message ||
            "Unable to fetch club activities."
        );
      }

      setActivities(activityData);
    } catch (error) {
      console.error("Manage Club Error:", error);
      setMessage(
        error.message || "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [clubId]);

  // ADD / EDIT UPCOMING EVENT
  const handleSaveEvent = async () => {
    if (!eventTitle.trim()) {
      alert("Please enter event name.");
      return;
    }

    try {
      const isEditing = Boolean(editingEventId);

      const url = isEditing
        ? `${API_BASE_URL}/api/club-activities/${clubId}/events/${editingEventId}`
        : `${API_BASE_URL}/api/club-activities/${clubId}/events`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: eventTitle.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to save event."
        );
      }

      setActivities(data.clubActivity);
      setEventTitle("");
      setEditingEventId(null);
    } catch (error) {
      console.error("Save Event Error:", error);
      alert(error.message);
    }
  };

  // EDIT EVENT
  const handleEditEvent = (event) => {
    setEventTitle(event.title);
    setEditingEventId(event._id);
  };

  // DELETE EVENT
  const handleDeleteEvent = async (eventId) => {
    if (
      !window.confirm("Are you sure you want to delete this event?")
    ) {
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/club-activities/${clubId}/events/${eventId}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to delete event."
        );
      }

      setActivities(data.clubActivity);
    } catch (error) {
      console.error("Delete Event Error:", error);
      alert(error.message);
    }
  };

  // ADD / EDIT PAST ACTIVITY
  const handleSaveActivity = async () => {
    if (!activityName.trim()) {
      alert("Please enter activity name.");
      return;
    }

    try {
      const isEditing = Boolean(editingActivityId);

      const url = isEditing
        ? `${API_BASE_URL}/api/club-activities/${clubId}/activities/${editingActivityId}`
        : `${API_BASE_URL}/api/club-activities/${clubId}/activities`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          activityName: activityName.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to save activity."
        );
      }

      setActivities(data.clubActivity);
      setActivityName("");
      setEditingActivityId(null);
    } catch (error) {
      console.error("Save Activity Error:", error);
      alert(error.message);
    }
  };

  // EDIT PAST ACTIVITY
  const handleEditActivity = (activity) => {
    setActivityName(activity.activityName);
    setEditingActivityId(activity._id);
  };

  // DELETE PAST ACTIVITY
  const handleDeleteActivity = async (activityId) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this activity?"
      )
    ) {
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/club-activities/${clubId}/activities/${activityId}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to delete activity."
        );
      }

      setActivities(data.clubActivity);
    } catch (error) {
      console.error("Delete Activity Error:", error);
      alert(error.message);
    }
  };

  // SELECT PHOTO
  const handlePhotoChange = (e) => {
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

    setSelectedPhoto(file);
  };

  // UPLOAD PHOTO
  const handleUploadPhoto = async () => {
    if (!selectedPhoto) {
      alert("Please select a photo.");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("photo", selectedPhoto);

      const response = await fetch(
        `${API_BASE_URL}/api/club-activities/${clubId}/photos`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to upload photo."
        );
      }

      setActivities(data.clubActivity);
      setSelectedPhoto(null);

      const fileInput = document.getElementById(
        "activity-photo-input"
      );

      if (fileInput) {
        fileInput.value = "";
      }
    } catch (error) {
      console.error("Upload Photo Error:", error);
      alert(error.message);
    }
  };

  // DELETE PHOTO
  const handleDeletePhoto = async (photoPath) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this photo?"
      )
    ) {
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/club-activities/${clubId}/photos`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ photoPath }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to delete photo."
        );
      }

      setActivities(data.clubActivity);
    } catch (error) {
      console.error("Delete Photo Error:", error);
      alert(error.message);
    }
  };

  // LOADING
  if (loading) {
    return (
      <div className="manage-club-page">
        <div className="manage-club-status">
          Loading...
        </div>
      </div>
    );
  }

  // ERROR
  if (message) {
    return (
      <div className="manage-club-page">
        <div className="manage-club-status error">
          {message}
        </div>

        <button
          className="manage-back-btn"
          onClick={() => navigate("/club-activities")}
        >
          ← Back to Clubs
        </button>
      </div>
    );
  }

  // PAGE
  return (
    <div className="manage-club-page">
      {/* HEADER */}
      <div className="manage-club-header">
        <button
          className="manage-back-btn"
          onClick={() => navigate("/club-activities")}
        >
          ← Back to Clubs
        </button>

        <div>
          <h1>{club?.name}</h1>
          <p>
            Manage upcoming events, past activities
            and activity photos.
          </p>
        </div>
      </div>

      {/* UPCOMING EVENTS */}
      <section className="manage-section">
        <div className="section-title-row">
          <div>
            <h2>Upcoming Events</h2>
            <p>Add, edit or delete upcoming club events.</p>
          </div>
        </div>

        <div className="manage-form">
          <input
            type="text"
            value={eventTitle}
            onChange={(e) => setEventTitle(e.target.value)}
            placeholder="Enter event name"
          />

          <button
            onClick={handleSaveEvent}
            className="add-btn"
          >
            {editingEventId ? "Update Event" : "Add Event"}
          </button>

          {editingEventId && (
            <button
              className="cancel-btn"
              onClick={() => {
                setEventTitle("");
                setEditingEventId(null);
              }}
            >
              Cancel
            </button>
          )}
        </div>

        <div className="items-list">
          {!activities?.upcomingEvents?.length ? (
            <p className="empty-text">
              No upcoming events added.
            </p>
          ) : (
            activities.upcomingEvents.map((event) => (
              <div className="manage-item" key={event._id}>
                <span>{event.title}</span>

                <div>
                  <button
                    className="edit-btn"
                    onClick={() => handleEditEvent(event)}
                  >
                    Edit
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() => handleDeleteEvent(event._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* PAST ACTIVITIES */}
      <section className="manage-section">
        <div className="section-title-row">
          <div>
            <h2>Past Activities</h2>
            <p>
              Add, edit or delete completed activities.
            </p>
          </div>
        </div>

        <div className="manage-form">
          <input
            type="text"
            value={activityName}
            onChange={(e) => setActivityName(e.target.value)}
            placeholder="Enter activity name"
          />

          <button
            onClick={handleSaveActivity}
            className="add-btn"
          >
            {editingActivityId
              ? "Update Activity"
              : "Add Activity"}
          </button>

          {editingActivityId && (
            <button
              className="cancel-btn"
              onClick={() => {
                setActivityName("");
                setEditingActivityId(null);
              }}
            >
              Cancel
            </button>
          )}
        </div>

        <div className="items-list">
          {!activities?.pastActivities?.length ? (
            <p className="empty-text">
              No past activities added.
            </p>
          ) : (
            activities.pastActivities.map((activity) => (
              <div
                className="manage-item"
                key={activity._id}
              >
                <span>{activity.activityName}</span>

                <div>
                  <button
                    className="edit-btn"
                    onClick={() => handleEditActivity(activity)}
                  >
                    Edit
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() =>
                      handleDeleteActivity(activity._id)
                    }
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* ACTIVITY PHOTOS */}
      <section className="manage-section">
        <div className="section-title-row">
          <div>
            <h2>Activity Photos</h2>
            <p>
              Upload and delete photos from club activities.
            </p>
          </div>
        </div>

        <div className="photo-upload-box">
          <input
            id="activity-photo-input"
            type="file"
            accept=".jpg,.jpeg,.png,.webp"
            onChange={handlePhotoChange}
          />

          <button
            className="add-btn"
            onClick={handleUploadPhoto}
          >
            Upload Photo
          </button>
        </div>

        <p className="photo-help">
          JPG, JPEG, PNG or WEBP · Maximum 5 MB
        </p>

        <div className="activity-photo-grid">
          {!activities?.activityPhotos?.length ? (
            <p className="empty-text">
              No activity photos uploaded.
            </p>
          ) : (
            activities.activityPhotos.map((photo, index) => (
              <div
                className="activity-photo-card"
                key={`${photo}-${index}`}
              >
                <img
                  src={`${API_BASE_URL}${photo}`}
                  alt={`Activity ${index + 1}`}
                />

                <button
                  className="delete-photo-btn"
                  onClick={() => handleDeletePhoto(photo)}
                >
                  Delete
                </button>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

export default ManageClubActivities;
