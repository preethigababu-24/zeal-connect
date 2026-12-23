
const express = require("express");
const GuestLecture = require("../models/GuestLecture");
const User = require("../models/User");
const upload = require("../upload");

const router = express.Router();

// CREATE GUEST LECTURE
router.post("/", upload.single("image"), async (req, res) => {
  try {
    const guestLectureData = {
      ...req.body,
      participants: req.body.participants
        ? JSON.parse(req.body.participants)
        : [],
      image: req.file ? `/uploads/${req.file.filename}` : "",
    };

    const guestLecture = new GuestLecture(guestLectureData);
    await guestLecture.save();

    res.status(201).json({
      message: "Guest Lecture Saved Successfully",
      guestLecture,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// GET ALL GUEST LECTURES WITH PARTICIPANT DETAILS
router.get("/", async (req, res) => {
  try {
    const guestLectures = await GuestLecture.find()
      .populate("participants", "name registerNumber year")
      .sort({ createdAt: -1 });

    res.status(200).json(guestLectures);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;
