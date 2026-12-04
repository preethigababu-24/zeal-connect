const express = require("express");
const cors = require("cors");

const app = express();

// Import Routes
const userRoutes = require("./routes/userRoutes");
const electionRoutes = require("./routes/electionRoutes");
const guestLectureRoutes = require("./routes/guestLectureRoutes");
const clubRoutes = require("./routes/clubRoutes");
const clubActivityRoutes = require("./routes/clubActivityRoutes");

// Middleware
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

// Routes
app.use("/api/users", userRoutes);
app.use("/api/elections", electionRoutes);
app.use("/api/guest-lectures", guestLectureRoutes);
app.use("/api/clubs", clubRoutes);
app.use("/api/club-activities", clubActivityRoutes);

// Test Route
app.get("/", (req, res) => {
  res.send("MCA Connect Backend is Running...");
});

module.exports = app;