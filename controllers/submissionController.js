import Submission from "../models/Submission.js";
import User from "../models/User.js";

/**
 * Creates a new dictionary submission.
 * Fetches the user from the DB to resolve their real name, since JWT only stores { id, role }.
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 */
export const createSubmission = async (req, res, next) => {
  try {
    const payload = req.body;

    // Fetch user to get their name (JWT doesn't contain it)
    const user = await User.findById(req.user.id);

    const doc = await Submission.create({
      domain: payload.domain || "natural",
      lang: payload.lang,
      term: payload.term,
      partOfSpeech: payload.partOfSpeech || null,
      gender: payload.gender || null,
      translation: payload.translation || {},
      definition: payload.definition || null,
      examples: payload.examples || [],
      sinceVersion: payload.sinceVersion || null,
      deprecatedIn: payload.deprecatedIn || null,
      relations: payload.relations || [],
      category: payload.category || "general",
      auxiliaryVerb: payload.auxiliaryVerb || null,
      submittedBy: req.user.id,
      submittedByName: user ? user.name : "Unknown User",
      status: "pending",
    });

    res.status(201).json({
      message: "Submission created successfully",
      id: doc._id,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Retrieves submissions created by the current user.
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 */
export const getMySubmissions = async (req, res, next) => {
  try {
    const items = await Submission.find({ submittedBy: req.user.id })
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ items });
  } catch (error) {
    next(error);
  }
};

/**
 * Retrieves all submissions for the dictionary view.
 * Admins see all statuses; regular users only see 'approved'.
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 */
export const getSubmissions = async (req, res, next) => {
  try {
    // Admins see everything, others only approved
    const filter = req.user.role === "admin" ? {} : { status: "approved" };

    // Optional language filter
    if (req.query.lang) {
      filter.lang = req.query.lang;
    }

    const items = await Submission.find(filter)
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({ items });
  } catch (error) {
    next(error);
  }
};
/**
 * Deletes a submission. Only admins can delete.
 */
export const deleteSubmission = async (req, res, next) => {
  try {
    const doc = await Submission.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ message: "Not found" });
    res.json({ message: "Deleted successfully" });
  } catch (error) {
    next(error);
  }
};

/**
 * Updates submission status (e.g., pending -> approved).
 */
export const updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const doc = await Submission.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true },
    );
    if (!doc) return res.status(404).json({ message: "Not found" });
    res.json({ message: "Status updated", doc });
  } catch (error) {
    next(error);
  }
};
/**
 * Retrieves a single submission by its ID.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export const getSubmissionById = async (req, res, next) => {
  try {
    const doc = await Submission.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: "Not found" });
    res.json(doc);
  } catch (error) {
    next(error);
  }
};

/**
 * Updates an existing submission.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export const updateSubmission = async (req, res, next) => {
  try {
    const payload = req.body;
    const doc = await Submission.findByIdAndUpdate(
      req.params.id,
      {
        domain: payload.domain,
        lang: payload.lang,
        term: payload.term,
        partOfSpeech: payload.partOfSpeech || null,
        gender: payload.gender || null,
        category: payload.category || "general",
        translation: payload.translation || {},
        definition: payload.definition || null,
        examples: payload.examples || [],
        relations: payload.relations || [],
        auxiliaryVerb: payload.auxiliaryVerb || null,
      },
      { new: true },
    );
    if (!doc) return res.status(404).json({ message: "Not found" });
    res.json({ message: "Updated successfully", doc });
  } catch (error) {
    next(error);
  }
};
