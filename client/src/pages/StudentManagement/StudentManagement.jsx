
import { useEffect, useState, useCallback } from "react";
import {
  FaSearch,
  FaUserPlus,
  FaEdit,
  FaTrash,
  FaGraduationCap,
  FaTimes,
  FaArrowUp,
} from "react-icons/fa";

import "./StudentManagement.css";

const API_URL = "http://localhost:5000/api/users";

function StudentManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [promotingId, setPromotingId] = useState(null);

  const [newStudent, setNewStudent] = useState({
    name: "",
    regNo: "",
    year: "I MCA",
    email: "",
  });

  // Read JSON response safely
  const getResponseData = async (response) => {
    const contentType = response.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      return response.json();
    }

    const text = await response.text();

    throw new Error(
      `Invalid server response (${response.status}). ${
        text ? text.substring(0, 150) : ""
      }`
    );
  };

  // Fetch all students
  const fetchStudents = useCallback(async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/students`);
      const data = await getResponseData(response);

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch students.");
      }

      // Supports either an array or { students: [...] }
      const studentList = Array.isArray(data)
        ? data
        : Array.isArray(data.students)
          ? data.students
          : [];

      const formattedStudents = studentList.map((student) => ({
        id: student._id || student.id,
        name: student.name || "",
        regNo: student.registerNumber || student.regNo || "",
        year: student.year || "I MCA",
        email: student.email || "",
        status: student.status || "Active",
      }));

      setStudents(formattedStudents);
    } catch (error) {
      console.error("Fetch Students Error:", error);
      alert(
        error.message ||
          "Unable to load students. Check whether the backend is running."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  // Open add student modal
  const addStudent = () => {
    setNewStudent({
      name: "",
      regNo: "",
      year: "I MCA",
      email: "",
    });

    setShowAddModal(true);
  };

  const closeAddModal = () => {
    if (!saving) {
      setShowAddModal(false);
    }
  };

  // Handle form input
  const handleStudentInput = (event) => {
    const { name, value } = event.target;

    setNewStudent((current) => ({
      ...current,
      [name]: value,
    }));
  };

  // Add student
  const saveStudent = async (event) => {
    event.preventDefault();

    const name = newStudent.name.trim();
    const registerNumber = newStudent.regNo.trim();
    const email = newStudent.email.trim();
    const year = newStudent.year;

    if (!name || !registerNumber || !email || !year) {
      alert("Please fill in all required fields.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(`${API_URL}/students`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          registerNumber,
          email,
          year,
        }),
      });

      const data = await getResponseData(response);

      if (!response.ok) {
        throw new Error(data.message || "Failed to add student.");
      }

      alert(
        `Student added successfully!\n\nLogin ID: ${registerNumber}\nPassword: ${registerNumber}`
      );

      setShowAddModal(false);

      setNewStudent({
        name: "",
        regNo: "",
        year: "I MCA",
        email: "",
      });

      await fetchStudents();
    } catch (error) {
      console.error("Add Student Error:", error);
      alert(error.message || "Failed to add student.");
    } finally {
      setSaving(false);
    }
  };

  // Delete student
  const deleteStudent = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this student?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      const response = await fetch(`${API_URL}/students/${id}`, {
        method: "DELETE",
      });

      const data = await getResponseData(response);

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete student.");
      }

      setStudents((current) =>
        current.filter((student) => student.id !== id)
      );

      alert("Student deleted successfully.");
    } catch (error) {
      console.error("Delete Student Error:", error);
      alert(error.message || "Failed to delete student.");
    } finally {
      setDeletingId(null);
    }
  };

  // Promote student from I MCA to II MCA
  const promoteStudent = async (student) => {
    if (student.year !== "I MCA") return;

    const confirmed = window.confirm(
      `Promote ${student.name} (${student.regNo}) to II MCA?`
    );

    if (!confirmed) return;

    try {
      setPromotingId(student.id);

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error(
          "Login token not found. Please log in to the admin account again."
        );
      }

      const response = await fetch(
        `${API_URL}/students/${student.id}/promote`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await getResponseData(response);

      if (!response.ok) {
        throw new Error(data.message || "Failed to promote student.");
      }

      alert("Student promoted to II MCA successfully!");

      await fetchStudents();
    } catch (error) {
      console.error("Promote Student Error:", error);
      alert(error.message || "Failed to promote student.");
    } finally {
      setPromotingId(null);
    }
  };

  // Edit student (display-only placeholder)
  const editStudent = (student) => {
    alert(
      `Edit Student\n\nName: ${student.name}\nRegister Number: ${
        student.regNo
      }\nYear: ${student.year}\nEmail: ${student.email || "—"}`
    );
  };

  // Search students
  const filteredStudents = students.filter((student) => {
    const search = searchTerm.toLowerCase().trim();

    return (
      student.name.toLowerCase().includes(search) ||
      student.regNo.toLowerCase().includes(search) ||
      student.email.toLowerCase().includes(search)
    );
  });

  const secondYearStudents = filteredStudents.filter(
    (student) => student.year === "II MCA"
  );

  const firstYearStudents = filteredStudents.filter(
    (student) => student.year === "I MCA"
  );

  // Student table
  const renderStudentTable = (studentList, year) => (
    <section className="student-section" key={year}>
      <div className="student-section-header">
        <div className="student-section-title">
          <div className="year-icon">
            <FaGraduationCap />
          </div>

          <div>
            <h2>{year}</h2>
            <p>
              {studentList.length}{" "}
              {studentList.length === 1 ? "student" : "students"}
            </p>
          </div>
        </div>
      </div>

      <div className="student-table-wrapper">
        <table className="student-table">
          <thead>
            <tr>
              <th>S.No</th>
              <th>Student</th>
              <th>Register Number</th>
              <th>Email</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {studentList.length > 0 ? (
              studentList.map((student, index) => (
                <tr key={student.id || student.regNo}>
                  <td className="serial-number">{index + 1}</td>

                  <td>
                    <div className="student-name-cell">
                      <div className="student-avatar">
                        {student.name.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <strong>{student.name}</strong>
                        <span>{student.year}</span>
                      </div>
                    </div>
                  </td>

                  <td>
                    <span className="register-number">
                      {student.regNo}
                    </span>
                  </td>

                  <td className="student-email">
                    {student.email || "—"}
                  </td>

                  <td>
                    <span
                      className={`student-status ${student.status.toLowerCase()}`}
                    >
                      {student.status}
                    </span>
                  </td>

                  <td>
                    <div className="student-actions">
                      {student.year === "I MCA" && (
                        <button
                          className="edit-student-btn"
                          type="button"
                          title="Promote to II MCA"
                          aria-label={`Promote ${student.name} to II MCA`}
                          onClick={() => promoteStudent(student)}
                          disabled={
                            promotingId === student.id ||
                            deletingId === student.id
                          }
                        >
                          <FaArrowUp />
                        </button>
                      )}

                      <button
                        className="edit-student-btn"
                        type="button"
                        title="Edit Student"
                        onClick={() => editStudent(student)}
                        disabled={
                          deletingId === student.id ||
                          promotingId === student.id
                        }
                      >
                        <FaEdit />
                      </button>

                      <button
                        className="delete-student-btn"
                        type="button"
                        title="Delete Student"
                        onClick={() => deleteStudent(student.id)}
                        disabled={
                          deletingId === student.id ||
                          promotingId === student.id
                        }
                      >
                        <FaTrash />
                      </button>

                      {promotingId === student.id && (
                        <span>Promoting...</span>
                      )}

                      {deletingId === student.id && (
                        <span>Deleting...</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="no-students">
                  No students found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );

  return (
    <div className="student-management-page">
      {/* Header */}
      <div className="student-management-header">
        <div>
          <h1>Student Management</h1>
          <p>Manage MCA students and department records</p>
        </div>

        <button
          className="add-student-btn"
          onClick={addStudent}
          type="button"
        >
          <FaUserPlus />
          Add Student
        </button>
      </div>

      {/* Summary */}
      <div className="student-summary">
        <div className="summary-card">
          <div className="summary-icon">
            <FaGraduationCap />
          </div>
          <div>
            <span>Total Students</span>
            <strong>{students.length}</strong>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon">
            <FaGraduationCap />
          </div>
          <div>
            <span>II MCA</span>
            <strong>
              {
                students.filter((student) => student.year === "II MCA")
                  .length
              }
            </strong>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon">
            <FaGraduationCap />
          </div>
          <div>
            <span>I MCA</span>
            <strong>
              {
                students.filter((student) => student.year === "I MCA")
                  .length
              }
            </strong>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="student-search-card">
        <div className="search-box">
          <FaSearch />

          <input
            type="text"
            placeholder="Search by name, register number or email..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>
      </div>

      {/* Student tables */}
      {loading ? (
        <div className="no-students">Loading students...</div>
      ) : (
        <>
          {renderStudentTable(secondYearStudents, "II MCA")}
          {renderStudentTable(firstYearStudents, "I MCA")}
        </>
      )}

      {/* Add student modal */}
      {showAddModal && (
        <div
          className="student-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeAddModal();
            }
          }}
        >
          <div className="student-modal">
            <div className="student-modal-header">
              <div>
                <h2>Add Student</h2>
                <p>
                  Add a new MCA student to the department records.
                </p>
              </div>

              <button
                type="button"
                className="student-modal-close"
                onClick={closeAddModal}
                title="Close"
                disabled={saving}
              >
                <FaTimes />
              </button>
            </div>

            <form className="student-form" onSubmit={saveStudent}>
              <div className="student-form-group">
                <label htmlFor="student-name">
                  Student Name <span>*</span>
                </label>

                <input
                  id="student-name"
                  type="text"
                  name="name"
                  placeholder="Enter student name"
                  value={newStudent.name}
                  onChange={handleStudentInput}
                  autoComplete="off"
                  required
                />
              </div>

              <div className="student-form-group">
                <label htmlFor="student-regno">
                  Register Number <span>*</span>
                </label>

                <input
                  id="student-regno"
                  type="text"
                  name="regNo"
                  placeholder="Enter register number"
                  value={newStudent.regNo}
                  onChange={handleStudentInput}
                  autoComplete="off"
                  required
                />
              </div>

              <div className="student-form-group">
                <label htmlFor="student-year">
                  Year <span>*</span>
                </label>

                <select
                  id="student-year"
                  name="year"
                  value={newStudent.year}
                  onChange={handleStudentInput}
                  required
                >
                  <option value="I MCA">I MCA</option>
                  <option value="II MCA">II MCA</option>
                </select>
              </div>

              <div className="student-form-group">
                <label htmlFor="student-email">
                  Email Address <span>*</span>
                </label>

                <input
                  id="student-email"
                  type="email"
                  name="email"
                  placeholder="Enter student email"
                  value={newStudent.email}
                  onChange={handleStudentInput}
                  autoComplete="off"
                  required
                />
              </div>

              <div
                className="student-password-info"
                style={{
                  marginTop: "4px",
                  marginBottom: "8px",
                  fontSize: "13px",
                  opacity: 0.75,
                }}
              >
                Student login password will automatically be the Register
                Number.
              </div>

              <div className="student-form-actions">
                <button
                  type="button"
                  className="student-cancel-btn"
                  onClick={closeAddModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="student-save-btn"
                  disabled={saving}
                >
                  <FaUserPlus />
                  {saving ? "Adding..." : "Add Student"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentManagement;
