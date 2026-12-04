const express = require("express");
const router = express.Router();

const Club = require("../models/Club");
const upload = require("../upload");

// ======================================================
// GET ALL CLUBS
// ======================================================

router.get("/", async (req, res) => {
  try {
    const clubs = await Club.find().sort({ name: 1 });

    res.status(200).json(clubs);
  } catch (error) {
    console.error("Get Clubs Error:", error);

    res.status(500).json({
      message: error.message,
    });
  }
});

// ======================================================
// CREATE CLUB
// ======================================================
// Backend route kept for compatibility.
// Admin UI will NOT show an Add Club button.
// ======================================================

router.post("/", async (req, res) => {
  try {
    const {
      name,
      coordinator,
      image,
      coordinatorImage,
    } = req.body;

    const existingClub = await Club.findOne({ name });

    if (existingClub) {
      return res.status(400).json({
        message: "Club already exists",
      });
    }

    const club = new Club({
      name,
      coordinator,
      image,
      coordinatorImage,
    });

    await club.save();

    res.status(201).json({
      message: "Club created successfully",
      club,
    });
  } catch (error) {
    console.error("Create Club Error:", error);

    res.status(500).json({
      message: error.message,
    });
  }
});

// ======================================================
// UPDATE CLUB COORDINATOR + PHOTO
// ======================================================

router.put(
  "/:id",
  upload.single("coordinatorImage"),
  async (req, res) => {
    try {
      const { coordinator } = req.body;

      const club = await Club.findById(req.params.id);

      if (!club) {
        return res.status(404).json({
          message: "Club not found",
        });
      }

      // Update coordinator name
      if (coordinator) {
        club.coordinator = coordinator.trim();
      }

      // Update coordinator photo if a new file was selected
      if (req.file) {
        club.coordinatorImage =
          `/uploads/${req.file.filename}`;
      }

      await club.save();

      res.status(200).json({
        message: "Coordinator updated successfully",
        club,
      });
    } catch (error) {
      console.error(
        "Update Coordinator Error:",
        error
      );

      res.status(500).json({
        message: error.message,
      });
    }
  }
);

// ======================================================
// EXPORT ROUTER
// ======================================================

module.exports = router;