import express from "express";
import Submission from "../models/Submission.js";
import { authenticate } from "../middlewares/authMiddleware.js";

const router = express.Router();

/**
 * @route   POST /api/v1/submissions
 * @desc    Create a new dictionary submission (term, phrase, or programming concept)
 * @access  Private (Requires JWT)
 */
router.post("/", authenticate, async (req, res, next) => {
  try {
    const payload = req.body;

    // Validate required fields
    if (!payload.term || !payload.lang) {
      return res
        .status(400)
        .json({ message: "Term and language are required" });
    }

    // Create the document in MongoDB
    const doc = await Submission.create({
      domain: payload.domain || "natural", // 'natural' or 'programming'
      lang: payload.lang, // e.g., 'de', 'csharp'
      term: payload.term, // e.g., 'Küche', 'Array.map'
      partOfSpeech: payload.partOfSpeech || null,
      translation: payload.translation || {},
      definition: payload.definition || null,
      examples: payload.examples || [],
      sinceVersion: payload.sinceVersion || null,
      deprecatedIn: payload.deprecatedIn || null,
      relations: payload.relations || [], // Array of connected concepts

      // Metadata from the authenticated user
      submittedBy: req.user.id,
      submittedByName: req.user.name,
      status: "pending", // Default status for new submissions
    });

    res.status(201).json({
      message: "Submission created successfully",
      id: doc._id,
    });
  } catch (error) {
    next(error); // Pass to global error handler
  }
});

/**
 * @route   GET /api/v1/submissions/my
 * @desc    Get current user's submissions
 * @access  Private (Requires JWT)
 */
router.get("/my", authenticate, async (req, res, next) => {
  try {
    const items = await Submission.find({ submittedBy: req.user.id })
      .sort({ createdAt: -1 }) // Newest first
      .limit(50); // Limit results to 50

    res.json({ items });
  } catch (error) {
    next(error);
  }
});

export default router;
