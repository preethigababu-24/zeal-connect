const express = require("express");
const GuestLecture = require("../models/GuestLecture");
const upload = require("../upload");

const router = express.Router();

// ======================================
// CREATE GUEST LECTURE + IMAGE
// ======================================
router.post("/", upload.single("image"), async (req, res) => {
  try {
    const guestLectureData = {
      ...req.body,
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

// ======================================
// GET ALL GUEST LECTURES
// ======================================
router.get("/", async (req, res) => {
  try {
    const guestLectures = await GuestLecture.find().sort({
      createdAt: -1,
    });

    res.status(200).json(guestLectures);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;