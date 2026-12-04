
const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
  addStudent,
  getStudents,
  deleteStudent,
  promoteStudent,
} = require("../controllers/userController");

const { protectAdmin } = require("../middleware/authMiddleware");

// Register and login
router.post("/register", registerUser);
router.post("/login", loginUser);

// Student management
router.post("/students", addStudent);
router.get("/students", getStudents);
router.delete("/students/:id", deleteStudent);

// Promote I MCA student to II MCA (admin only)
router.patch(
  "/students/:id/promote",
  protectAdmin,
  promoteStudent
);

module.exports = router;
