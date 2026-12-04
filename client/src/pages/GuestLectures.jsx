import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./GuestLectures.css";

function GuestLectures() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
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
  });

  const [guestLectures, setGuestLectures] = useState([]);
  const [message, setMessage] = useState("");
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  // ============================
  // GET SAVED GUEST LECTURES
  // ============================
  const fetchGuestLectures = async () => {
    try {
      const response = await fetch(
        "http://10.76.161.138:5000/api/guest-lectures"
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load guest lectures"
        );
      }

      setGuestLectures(data);
    } catch (error) {
      console.error("Fetch Guest Lectures Error:", error);
    }
  };

  useEffect(() => {
    fetchGuestLectures();
  }, []);

  // ============================
  // HANDLE INPUT
  // ============================
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  // ============================
  // HANDLE IMAGE
  // ============================
  const handleImageChange = (e) => {
    const selectedFile = e.target.files[0];

    if (!selectedFile) {
      return;
    }

    // Maximum 5 MB
    if (selectedFile.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setImage(selectedFile);

    const previewUrl = URL.createObjectURL(selectedFile);
    setImagePreview(previewUrl);
  };

  // ============================
  // SAVE GUEST LECTURE
  // ============================
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const uploadData = new FormData();

      Object.keys(formData).forEach((key) => {
        uploadData.append(key, formData[key]);
      });

      if (image) {
        uploadData.append("image", image);
      }

      const response = await fetch(
        "http://10.76.161.138:5000/api/guest-lectures",
        {
          method: "POST",
          body: uploadData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to save guest lecture"
        );
      }

      setMessage("Guest Lecture Saved Successfully!");

      setGuestLectures((previousLectures) => [
        data.guestLecture,
        ...previousLectures,
      ]);

      // Clear form
      setFormData({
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
      });

      setImage(null);
      setImagePreview("");

      // Reset file input
      const fileInput = document.getElementById(
        "guestLectureImage"
      );

      if (fileInput) {
        fileInput.value = "";
      }

    } catch (error) {
      console.error("Guest Lecture Error:", error);
      setMessage(error.message);
    }
  };

  // ============================
  // FORMAT DATE
  // ============================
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

        {/* ============================
            HEADER
        ============================ */}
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


        {/* ============================
            FORM
        ============================ */}
        <form
          className="guest-lecture-form"
          onSubmit={handleSubmit}
        >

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


          {/* ============================
              IMAGE UPLOAD
          ============================ */}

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


          <button
            type="submit"
            className="submit-guest-btn"
          >
            Save Guest Lecture
          </button>


          {message && (
            <p className="form-message">
              {message}
            </p>
          )}

        </form>


        {/* ============================
            SAVED GUEST LECTURES
        ============================ */}

        <div className="saved-guest-lectures">

          <h2>Saved Guest Lectures</h2>

          {guestLectures.length === 0 ? (

            <p className="no-lectures">
              No guest lectures added yet.
            </p>

          ) : (

            <div className="guest-lecture-list">

              {guestLectures.map((lecture) => (

                <div
                  className="guest-lecture-card"
                  key={lecture._id}
                >

                  {/* IMAGE */}
                  {lecture.image && (
                    <div className="lecture-image-container">
                      <img
                        src={`http://10.76.161.138:5000${lecture.image}`}
                        alt={lecture.resourcePerson}
                        className="lecture-image"
                      />
                    </div>
                  )}

                  <div className="lecture-card-header">

                    <div>
                      <h3>
                        {lecture.resourcePerson}
                      </h3>

                      <p>
                        {lecture.designation}
                      </p>
                    </div>

                    <span className="lecture-date">
                      {formatDate(lecture.date)}
                    </span>

                  </div>


                  <div className="lecture-card-details">

                    <p>
                      <strong>Time:</strong>{" "}
                      {lecture.time}
                    </p>

                    <p>
                      <strong>Venue:</strong>{" "}
                      {lecture.venue}
                    </p>

                    <p>
                      <strong>Topic:</strong>{" "}
                      {lecture.topic}
                    </p>

                    <p>
                      <strong>Official Address:</strong>{" "}
                      {lecture.officialAddress}
                    </p>

                    <p>
                      <strong>Contact No:</strong>{" "}
                      {lecture.contactNo}
                    </p>

                    <p>
                      <strong>Mail ID:</strong>{" "}
                      {lecture.mailId}
                    </p>

                    {lecture.feedback && (
                      <p>
                        <strong>Feedback:</strong>{" "}
                        {lecture.feedback}
                      </p>
                    )}

                    {lecture.signature && (
                      <p>
                        <strong>Signature:</strong>{" "}
                        {lecture.signature}
                      </p>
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
