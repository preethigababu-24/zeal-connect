
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./GuestLectures.css";

const SERVER_URL = (
  import.meta.env.VITE_API_URL ||
  "https://zeal-connect-api.onrender.com"
).replace(/\/+$/, "");

const API_URL = `${SERVER_URL}/api/guest-lectures`;
const STUDENTS_API_URL = `${SERVER_URL}/api/users/students`;

function GuestLectures() {
  const navigate = useNavigate();

  const initialFormData = {
    date: "",
    time: "",
    venue: "",
    resourcePerson: "",
    designation: "",
    officialAddress: "",
    topic: "",
    contactNo: "",
    mailId: "",
    feedback: "",
    signature: "",
  };

  const [formData, setFormData] = useState(initialFormData);
  const [guestLectures, setGuestLectures] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedParticipants, setSelectedParticipants] = useState([]);
  const [message, setMessage] = useState("");
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [loadingStudents, setLoadingStudents] = useState(true);

  // GET SAVED GUEST LECTURES
  const fetchGuestLectures = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load guest lectures");
      }

      setGuestLectures(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Fetch Guest Lectures Error:", error);
    }
  };

  // GET STUDENTS
  const fetchStudents = async () => {
    try {
      setLoadingStudents(true);

      const response = await fetch(STUDENTS_API_URL);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load students");
      }

      setStudents(data.students || []);
    } catch (error) {
      console.error("Fetch Students Error:", error);
      setMessage(`Unable to load students: ${error.message}`);
    } finally {
      setLoadingStudents(false);
    }
  };

  useEffect(() => {
    fetchGuestLectures();
    fetchStudents();
  }, []);

  // HANDLE FORM INPUTS
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // SELECT / DESELECT PARTICIPANTS
  const handleParticipantChange = (studentId) => {
    setSelectedParticipants((previous) =>
      previous.includes(studentId)
        ? previous.filter((id) => id !== studentId)
        : [...previous, studentId]
    );
  };

  // HANDLE IMAGE
  const handleImageChange = (e) => {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) return;

    if (selectedFile.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setImage(selectedFile);
    setImagePreview(URL.createObjectURL(selectedFile));
  };

  // SAVE GUEST LECTURE
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const uploadData = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        uploadData.append(key, value);
      });

      // Backend route expects participants as a JSON string.
      uploadData.append(
        "participants",
        JSON.stringify(selectedParticipants)
      );

      if (image) {
        uploadData.append("image", image);
      }

      const response = await fetch(API_URL, {
        method: "POST",
        body: uploadData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save guest lecture");
      }

      setMessage("Guest Lecture Saved Successfully!");

      // Reload to get populated participant details from backend.
      await fetchGuestLectures();

      setFormData(initialFormData);
      setSelectedParticipants([]);
      setImage(null);
      setImagePreview("");

      const fileInput = document.getElementById("guestLectureImage");
      if (fileInput) fileInput.value = "";
    } catch (error) {
      console.error("Guest Lecture Error:", error);
      setMessage(error.message || "Failed to save guest lecture.");
    }
  };

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  return (
    <div className="guest-lecture-page">
      <div className="guest-lecture-container">
        {/* HEADER */}
        <div className="guest-lecture-header">
          <button
            className="back-btn"
            onClick={() => navigate("/admin")}
          >
            ← Back to Admin Dashboard
          </button>

          <h1>Guest Lecture</h1>
          <p>Guest Lecture Details Form</p>
        </div>

        {/* FORM */}
        <form className="guest-lecture-form" onSubmit={handleSubmit}>
          <h2>Lecture Details</h2>

          <div className="form-row">
            <div className="form-group">
              <label>Date</label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Time</label>
              <input
                type="time"
                name="time"
                value={formData.time}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Venue</label>
            <input
              type="text"
              name="venue"
              placeholder="Enter venue"
              value={formData.venue}
              onChange={handleChange}
              required
            />
          </div>

          <h2>Resource Person Details</h2>

          <div className="form-group">
            <label>Resource Person</label>
            <input
              type="text"
              name="resourcePerson"
              placeholder="Enter resource person's name"
              value={formData.resourcePerson}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Designation</label>
            <input
              type="text"
              name="designation"
              placeholder="Enter designation"
              value={formData.designation}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Official Address</label>
            <textarea
              name="officialAddress"
              placeholder="Enter official address"
              value={formData.officialAddress}
              onChange={handleChange}
              rows="4"
              required
            />
          </div>

          <div className="form-group">
            <label>Topic</label>
            <textarea
              name="topic"
              placeholder="Enter lecture topic"
              value={formData.topic}
              onChange={handleChange}
              rows="3"
              required
            />
          </div>

          <h2>Contact Details</h2>

          <div className="form-row">
            <div className="form-group">
              <label>Contact No</label>
              <input
                type="tel"
                name="contactNo"
                placeholder="Enter contact number"
                value={formData.contactNo}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Mail ID</label>
              <input
                type="email"
                name="mailId"
                placeholder="Enter email address"
                value={formData.mailId}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <h2>Feedback</h2>

          <div className="form-group">
            <textarea
              name="feedback"
              placeholder="Enter feedback"
              value={formData.feedback}
              onChange={handleChange}
              rows="5"
            />
          </div>

          <h2>Signature</h2>

          <div className="form-group">
            <input
              type="text"
              name="signature"
              placeholder="Enter name / signature"
              value={formData.signature}
              onChange={handleChange}
            />
          </div>

          {/* PARTICIPANT SELECTION */}
          <h2>Participating Students</h2>

          <div className="form-group">
            <p>
              Select the students who participated in this guest lecture.
              Selected: {selectedParticipants.length}
            </p>

            {loadingStudents ? (
              <p>Loading students...</p>
            ) : students.length === 0 ? (
              <p>No students found. Check the students API.</p>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: "10px",
                  maxHeight: "280px",
                  overflowY: "auto",
                  padding: "12px",
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                }}
              >
                {students.map((student) => (
                  <label
                    key={student._id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      padding: "8px",
                      cursor: "pointer",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={selectedParticipants.includes(student._id)}
                      onChange={() =>
                        handleParticipantChange(student._id)
                      }
                    />

                    <span>
                      <strong>{student.name}</strong>
                      <br />
                      <small>
                        {student.registerNumber || "No register number"}
                        {student.year ? ` · ${student.year}` : ""}
                      </small>
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* IMAGE UPLOAD */}
          <h2>Guest / Lecture Image</h2>

          <div className="form-group">
            <label>Upload Image</label>
            <input
              id="guestLectureImage"
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={handleImageChange}
            />

            {image && (
              <p className="selected-image-name">
                Selected: {image.name}
              </p>
            )}

            {imagePreview && (
              <div className="image-preview-container">
                <img
                  src={imagePreview}
                  alt="Guest Lecture Preview"
                  className="image-preview"
                />
              </div>
            )}
          </div>

          <button type="submit" className="submit-guest-btn">
            Save Guest Lecture
          </button>

          {message && <p className="form-message">{message}</p>}
        </form>

        {/* SAVED GUEST LECTURES */}
        <div className="saved-guest-lectures">
          <h2>Saved Guest Lectures</h2>

          {guestLectures.length === 0 ? (
            <p className="no-lectures">No guest lectures added yet.</p>
          ) : (
            <div className="guest-lecture-list">
              {guestLectures.map((lecture) => (
                <div className="guest-lecture-card" key={lecture._id}>
                  {lecture.image && (
                    <div className="lecture-image-container">
                      <img
                        src={`${SERVER_URL}${lecture.image}`}
                        alt={lecture.resourcePerson}
                        className="lecture-image"
                      />
                    </div>
                  )}

                  <div className="lecture-card-header">
                    <div>
                      <h3>{lecture.resourcePerson}</h3>
                      <p>{lecture.designation}</p>
                    </div>

                    <span className="lecture-date">
                      {formatDate(lecture.date)}
                    </span>
                  </div>

                  <div className="lecture-card-details">
                    <p><strong>Time:</strong> {lecture.time}</p>
                    <p><strong>Venue:</strong> {lecture.venue}</p>
                    <p><strong>Topic:</strong> {lecture.topic}</p>
                    <p><strong>Official Address:</strong> {lecture.officialAddress}</p>
                    <p><strong>Contact No:</strong> {lecture.contactNo}</p>
                    <p><strong>Mail ID:</strong> {lecture.mailId}</p>

                    {lecture.feedback && (
                      <p><strong>Feedback:</strong> {lecture.feedback}</p>
                    )}

                    {lecture.signature && (
                      <p><strong>Signature:</strong> {lecture.signature}</p>
                    )}

                    {/* SELECTED PARTICIPANTS */}
                    {lecture.participants?.length > 0 && (
                      <div style={{ marginTop: "16px" }}>
                        <h3>Participating Students</h3>

                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
                            gap: "12px",
                            marginTop: "10px",
                          }}
                        >
                          {lecture.participants.map((student) => (
                            <div
                              key={student._id || student}
                              style={{
                                padding: "10px",
                                border: "1px solid #ddd",
                                borderRadius: "8px",
                              }}
                            >
                              <strong>{student.name || "Student"}</strong>
                              <p style={{ margin: "4px 0" }}>
                                {student.registerNumber || ""}
                              </p>
                              <small>{student.year || ""}</small>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default GuestLectures;
