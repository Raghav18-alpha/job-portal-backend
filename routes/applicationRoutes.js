const express = require("express");
const router = express.Router();
const Application = require("../models/Application");
const Job = require("../models/Job");
const protect = require("../middleware/authMiddleware");
router.post("/:jobId", protect, async (req, res) => {
  try {
    // Only job seekers can apply
    if (req.user.role !== "jobseeker") {
      return res.status(403).json({
        message: "Only job seekers can apply for jobs"
      });
    }

    // Check whether job exists
    const job = await Job.findById(req.params.jobId);

    if (!job) {
      return res.status(404).json({
        message: "Job not found"
      });
    }

    // Prevent employer from applying to their own job
    if (job.employer.toString() === req.user._id.toString()) {
      return res.status(403).json({
        message: "You cannot apply to your own job"
      });
    }

    // Prevent duplicate applications
    const existingApplication = await Application.findOne({
      job: req.params.jobId,
      applicant: req.user._id
    });

    if (existingApplication) {
      return res.status(400).json({
        message: "You have already applied for this job"
      });
    }

    const application = await Application.create({
      job: req.params.jobId,
      applicant: req.user._id,
      coverLetter: req.body.coverLetter || ""
    });

    res.status(201).json({
      message: "Application submitted successfully",
      application
    });

  } catch (error) {
    res.status(500).json({
      message: "Error submitting application",
      error: error.message
    });
  }
});
router.get("/my", protect, async (req, res) => {
  try {
    if (req.user.role !== "jobseeker") {
      return res.status(403).json({
        message: "Only job seekers can view their applications"
      });
    }

    const applications = await Application.find({
      applicant: req.user._id
    })
      .populate("job")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Applications fetched successfully",
      count: applications.length,
      applications
    });

  } catch (error) {
    res.status(500).json({
      message: "Error fetching applications",
      error: error.message
    });
  }
});
router.get("/employer", protect, async (req, res) => {
  try {
    if (req.user.role !== "employer") {
      return res.status(403).json({
        message: "Only employers can view applications"
      });
    }

    const jobs = await Job.find({
      employer: req.user._id
    }).select("_id");

    const jobIds = jobs.map(job => job._id);

    const applications = await Application.find({
      job: { $in: jobIds }
    })
      .populate("job")
      .populate("applicant", "name email phone skills experience education")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Applications fetched successfully",
      count: applications.length,
      applications
    });

  } catch (error) {
    res.status(500).json({
      message: "Error fetching applications",
      error: error.message
    });
  }
});

router.put("/:id/status", protect, async (req, res) => {
  try {
    if (req.user.role !== "employer") {
      return res.status(403).json({
        message: "Only employers can update application status"
      });
    }

    const application = await Application.findById(req.params.id)
      .populate("job");

    if (!application) {
      return res.status(404).json({
        message: "Application not found"
      });
    }

    // Check whether employer owns the job
    if (
      !application.job.employer ||
      application.job.employer.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "You can only update applications for your own jobs"
      });
    }

    const { status } = req.body;

    if (!["pending", "accepted", "rejected"].includes(status)) {
      return res.status(400).json({
        message: "Invalid status. Use pending, accepted, or rejected"
      });
    }

    application.status = status;

    await application.save();

    res.status(200).json({
      message: "Application status updated successfully",
      application
    });

  } catch (error) {
    res.status(500).json({
      message: "Error updating application status",
      error: error.message
    });
  }
});


module.exports = router;