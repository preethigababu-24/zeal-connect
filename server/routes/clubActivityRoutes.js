const express = require("express");
const router = express.Router();

const Club = require("../models/Club");
const ClubActivity = require("../models/ClubActivity");
const upload = require("../upload");

// ======================================================
// GET CLUB ACTIVITIES
// ======================================================

router.get("/:clubId", async (req, res) => {
  try {
    const { clubId } = req.params;

    const club = await Club.findById(clubId);

    if (!club) {
      return res.status(404).json({
        message: "Club not found",
      });
    }

    let clubActivity = await ClubActivity.findOne({
      clubId,
    });

    if (!clubActivity) {
      clubActivity = await ClubActivity.create({
        clubId,
        upcomingEvents: [],
        pastActivities: [],
        activityPhotos: [],
      });
    }

    res.status(200).json(clubActivity);
  } catch (error) {
    console.error("Get Club Activities Error:", error);

    res.status(500).json({
      message: error.message,
    });
  }
});

// ======================================================
// ADD UPCOMING EVENT
// ======================================================

router.post("/:clubId/events", async (req, res) => {
  try {
    const { clubId } = req.params;
    const { title } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        message: "Event title is required",
      });
    }

    let clubActivity = await ClubActivity.findOne({
      clubId,
    });

    if (!clubActivity) {
      clubActivity = new ClubActivity({
        clubId,
      });
    }

    clubActivity.upcomingEvents.push({
      title: title.trim(),
    });

    await clubActivity.save();

    res.status(201).json({
      message: "Upcoming event added successfully",
      clubActivity,
    });
  } catch (error) {
    console.error("Add Event Error:", error);

    res.status(500).json({
      message: error.message,
    });
  }
});

// ======================================================
// EDIT UPCOMING EVENT
// ======================================================

router.put(
  "/:clubId/events/:eventId",
  async (req, res) => {
    try {
      const { clubId, eventId } = req.params;
      const { title } = req.body;

      if (!title || !title.trim()) {
        return res.status(400).json({
          message: "Event title is required",
        });
      }

      const clubActivity = await ClubActivity.findOne({
        clubId,
      });

      if (!clubActivity) {
        return res.status(404).json({
          message: "Club activities not found",
        });
      }

      const event = clubActivity.upcomingEvents.id(
        eventId
      );

      if (!event) {
        return res.status(404).json({
          message: "Event not found",
        });
      }

      event.title = title.trim();

      await clubActivity.save();

      res.status(200).json({
        message: "Event updated successfully",
        clubActivity,
      });
    } catch (error) {
      console.error("Edit Event Error:", error);

      res.status(500).json({
        message: error.message,
      });
    }
  }
);

// ======================================================
// DELETE UPCOMING EVENT
// ======================================================

router.delete(
  "/:clubId/events/:eventId",
  async (req, res) => {
    try {
      const { clubId, eventId } = req.params;

      const clubActivity = await ClubActivity.findOne({
        clubId,
      });

      if (!clubActivity) {
        return res.status(404).json({
          message: "Club activities not found",
        });
      }

      const event = clubActivity.upcomingEvents.id(
        eventId
      );

      if (!event) {
        return res.status(404).json({
          message: "Event not found",
        });
      }

      event.deleteOne();

      await clubActivity.save();

      res.status(200).json({
        message: "Event deleted successfully",
        clubActivity,
      });
    } catch (error) {
      console.error("Delete Event Error:", error);

      res.status(500).json({
        message: error.message,
      });
    }
  }
);

// ======================================================
// ADD PAST ACTIVITY
// ======================================================

router.post("/:clubId/activities", async (req, res) => {
  try {
    const { clubId } = req.params;
    const { activityName } = req.body;

    if (!activityName || !activityName.trim()) {
      return res.status(400).json({
        message: "Activity name is required",
      });
    }

    let clubActivity = await ClubActivity.findOne({
      clubId,
    });

    if (!clubActivity) {
      clubActivity = new ClubActivity({
        clubId,
      });
    }

    clubActivity.pastActivities.push({
      activityName: activityName.trim(),
    });

    await clubActivity.save();

    res.status(201).json({
      message: "Past activity added successfully",
      clubActivity,
    });
  } catch (error) {
    console.error("Add Past Activity Error:", error);

    res.status(500).json({
      message: error.message,
    });
  }
});

// ======================================================
// EDIT PAST ACTIVITY
// ======================================================

router.put(
  "/:clubId/activities/:activityId",
  async (req, res) => {
    try {
      const { clubId, activityId } = req.params;
      const { activityName } = req.body;

      if (!activityName || !activityName.trim()) {
        return res.status(400).json({
          message: "Activity name is required",
        });
      }

      const clubActivity = await ClubActivity.findOne({
        clubId,
      });

      if (!clubActivity) {
        return res.status(404).json({
          message: "Club activities not found",
        });
      }

      const activity = clubActivity.pastActivities.id(
        activityId
      );

      if (!activity) {
        return res.status(404).json({
          message: "Activity not found",
        });
      }

      activity.activityName = activityName.trim();

      await clubActivity.save();

      res.status(200).json({
        message: "Past activity updated successfully",
        clubActivity,
      });
    } catch (error) {
      console.error(
        "Edit Past Activity Error:",
        error
      );

      res.status(500).json({
        message: error.message,
      });
    }
  }
);

// ======================================================
// DELETE PAST ACTIVITY
// ======================================================

router.delete(
  "/:clubId/activities/:activityId",
  async (req, res) => {
    try {
      const { clubId, activityId } = req.params;

      const clubActivity = await ClubActivity.findOne({
        clubId,
      });

      if (!clubActivity) {
        return res.status(404).json({
          message: "Club activities not found",
        });
      }

      const activity = clubActivity.pastActivities.id(
        activityId
      );

      if (!activity) {
        return res.status(404).json({
          message: "Activity not found",
        });
      }

      activity.deleteOne();

      await clubActivity.save();

      res.status(200).json({
        message: "Past activity deleted successfully",
        clubActivity,
      });
    } catch (error) {
      console.error(
        "Delete Past Activity Error:",
        error
      );

      res.status(500).json({
        message: error.message,
      });
    }
  }
);

// ======================================================
// UPLOAD ACTIVITY PHOTO
// ======================================================

router.post(
  "/:clubId/photos",
  upload.single("photo"),
  async (req, res) => {
    try {
      const { clubId } = req.params;

      if (!req.file) {
        return res.status(400).json({
          message: "Please select a photo",
        });
      }

      let clubActivity = await ClubActivity.findOne({
        clubId,
      });

      if (!clubActivity) {
        clubActivity = new ClubActivity({
          clubId,
        });
      }

      const photoPath = `/uploads/${req.file.filename}`;

      clubActivity.activityPhotos.push(photoPath);

      await clubActivity.save();

      res.status(201).json({
        message: "Activity photo uploaded successfully",
        clubActivity,
      });
    } catch (error) {
      console.error(
        "Upload Activity Photo Error:",
        error
      );

      res.status(500).json({
        message: error.message,
      });
    }
  }
);

// ======================================================
// DELETE ACTIVITY PHOTO
// ======================================================

router.delete("/:clubId/photos", async (req, res) => {
  try {
    const { clubId } = req.params;
    const { photoPath } = req.body;

    if (!photoPath) {
      return res.status(400).json({
        message: "Photo path is required",
      });
    }

    const clubActivity = await ClubActivity.findOne({
      clubId,
    });

    if (!clubActivity) {
      return res.status(404).json({
        message: "Club activities not found",
      });
    }

    clubActivity.activityPhotos =
      clubActivity.activityPhotos.filter(
        (photo) => photo !== photoPath
      );

    await clubActivity.save();

    res.status(200).json({
      message: "Activity photo deleted successfully",
      clubActivity,
    });
  } catch (error) {
    console.error(
      "Delete Activity Photo Error:",
      error
    );

    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;