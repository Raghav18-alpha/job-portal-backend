const express = require("express");
const router = express.Router();
const Job = require("../models/Job");
const protect = require("../middleware/authMiddleware");

router.post("/", protect, async (req, res) => {
  try {
    if (req.user.role !== "employer") {
      return res.status(403).json({
        message: "Only employers can create jobs"
      });
    }

    const {
      title,
      description,
      company,
      location,
      salary,
      skills,
      experience
    } = req.body;

    const job = await Job.create({
      title,
      description,
      company,
      location,
      salary,
      skills,
      experience,
      employer: req.user._id
    });

    res.status(201).json({
      message: "Job created successfully",
      job
    });

  } catch (error) {
    res.status(500).json({
      message: "Error creating job",
      error: error.message
    });
  }
});

router.get("/", async (req, res) => {
  try {
    const jobs = await Job.find()
      .populate("employer", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Jobs fetched successfully",
      count: jobs.length,
      jobs
    });

  } catch (error) {
    res.status(500).json({
      message: "Error fetching jobs",
      error: error.message
    });
  }
});


router.get("/:id", async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate("employer", "name email");

    if (!job) {
      return res.status(404).json({
        message: "Job not found"
      });
    }

    res.status(200).json({
      message: "Job fetched successfully",
      job
    });

  } catch (error) {
    res.status(500).json({
      message: "Error fetching job",
      error: error.message
    });
  }
});


router.put("/:id", protect, async (req, res) => {
  try {
    if (req.user.role !== "employer") {
      return res.status(403).json({
        message: "Only employers can update jobs"
      });
    }

    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        message: "Job not found"
      });
    }

    
    if (
      !job.employer ||
      job.employer.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "You can only update your own jobs"
      });
    }

    const {
      title,
      description,
      company,
      location,
      salary,
      skills,
      experience
    } = req.body;

    if (title !== undefined) job.title = title;
    if (description !== undefined) job.description = description;
    if (company !== undefined) job.company = company;
    if (location !== undefined) job.location = location;
    if (salary !== undefined) job.salary = salary;
    if (skills !== undefined) job.skills = skills;
    if (experience !== undefined) job.experience = experience;

    const updatedJob = await job.save();

    res.status(200).json({
      message: "Job updated successfully",
      job: updatedJob
    });

  } catch (error) {
    res.status(500).json({
      message: "Error updating job",
      error: error.message
    });
  }
});
router.delete("/:id", protect, async (req, res) => {
  try {
  
    if (req.user.role !== "employer") {
      return res.status(403).json({
        message: "Only employers can delete jobs"
      });
    }

   
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        message: "Job not found"
      });
    }

  
    if (
      !job.employer ||
      job.employer.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "You can only delete your own jobs"
      });
    }

  
    await Job.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Job deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: "Error deleting job",
      error: error.message
    });
  }
});


module.exports = router;