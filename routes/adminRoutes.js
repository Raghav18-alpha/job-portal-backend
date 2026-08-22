const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Job = require("../models/Job");
const Application = require("../models/Application");
const protect = require("../middleware/authMiddleware");
const adminOnly = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "Admin access required"
    });
  }

  next();
};
router.get("/users", protect, adminOnly, async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Users fetched successfully",
      count: users.length,
      users
    });

  } catch (error) {
    res.status(500).json({
      message: "Error fetching users",
      error: error.message
    });
  }
});
router.get("/jobs", protect, adminOnly, async (req, res) => {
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
router.get(
  "/applications",
  protect,
  adminOnly,
  async (req, res) => {
    try {
      const applications = await Application.find()
        .populate("job")
        .populate(
          "applicant",
          "name email phone skills experience education"
        )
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
  }
);
router.delete(
  "/users/:id",
  protect,
  adminOnly,
  async (req, res) => {
    try {

      if (req.params.id === req.user._id.toString()) {
        return res.status(400).json({
          message: "Admin cannot delete their own account"
        });
      }

      const user = await User.findById(req.params.id);

      if (!user) {
        return res.status(404).json({
          message: "User not found"
        });
      }

     
      if (user.role === "employer") {

        const jobs = await Job.find({
          employer: user._id
        }).select("_id");

        const jobIds = jobs.map(job => job._id);

        
        await Application.deleteMany({
          job: { $in: jobIds }
        });

       
        await Job.deleteMany({
          employer: user._id
        });
      }

      
      if (user.role === "jobseeker") {
        await Application.deleteMany({
          applicant: user._id
        });
      }

     
      await User.findByIdAndDelete(user._id);

      res.status(200).json({
        message: "User deleted successfully",
        deletedUser: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });

    } catch (error) {
      res.status(500).json({
        message: "Error deleting user",
        error: error.message
      });
    }
  }
);


router.get("/stats", protect, adminOnly, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();

    const totalJobs = await Job.countDocuments();

    const totalApplications = await Application.countDocuments();

    const pendingApplications = await Application.countDocuments({
      status: "pending"
    });

    const acceptedApplications = await Application.countDocuments({
      status: "accepted"
    });

    const rejectedApplications = await Application.countDocuments({
      status: "rejected"
    });

    res.status(200).json({
      message: "Admin statistics fetched successfully",
      statistics: {
        totalUsers,
        totalJobs,
        totalApplications,
        pendingApplications,
        acceptedApplications,
        rejectedApplications
      }
    });

  } catch (error) {
    res.status(500).json({
      message: "Error fetching admin statistics",
      error: error.message
    });
  }
});
module.exports = router;