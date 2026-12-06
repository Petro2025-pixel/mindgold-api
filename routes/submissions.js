import { Router } from "express";
import {
  createSubmission,
  getMySubmissions,
  getSubmissions,
  deleteSubmission,
  updateStatus,
  getSubmissionById,
  updateSubmission,
} from "../controllers/submissionController.js";
import { authenticate, requireAdmin } from "../middlewares/authMiddleware.js";
import { validate } from "../middlewares/validate.js";
import { submissionSchema } from "../schemas/submissionSchema.js";

/**
 * Express router for dictionary submission endpoints.
 * @type {import('express').Router}
 */
const router = Router();

/**
 * @route   POST /api/v1/submissions
 * @desc    Create a new dictionary submission
 * @access  Private (Requires JWT)
 */
router.post("/", authenticate, validate(submissionSchema), createSubmission);

/**
 * @route   GET /api/v1/submissions/my
 * @desc    Get current user's submissions
 * @access  Private (Requires JWT)
 */
router.get("/my", authenticate, getMySubmissions);
/**
 * @route   GET /api/v1/submissions
 * @desc    Get all submissions (for dictionary view)
 * @access  Private (Requires JWT)
 */
router.get("/", authenticate, getSubmissions);
router.delete("/:id", authenticate, requireAdmin, deleteSubmission);
router.patch("/:id/status", authenticate, requireAdmin, updateStatus);
router.get("/:id", authenticate, getSubmissionById);
router.put("/:id", authenticate, requireAdmin, updateSubmission);

export default router;
