import mongoose from "mongoose";

/**
 * Represents a relationship between two concepts (terms).
 * @typedef {Object} Relation
 * @property {string} type - The type of relationship (e.g., 'SYNONYM', 'HAS_PART').
 * @property {string} target - The target term or concept (e.g., 'sich erfreuen').
 * @property {string|null} targetLang - The language of the target (for 'EQUIVALENT_IN').
 * @property {string|null} grammaticalCase - The case required (for 'VERB_PREP_CASE').
 * @property {string|null} note - Optional context or warning (e.g., "lazy in C#").
 */
const relationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
      enum: [
        // --- NATURAL LANGUAGES (Vocabulary & Grammar) ---
        "SYNONYM", // Synonym (e.g., "sich freuen" -> "sich erfreuen")
        "ANTONYM", // Antonym (e.g., "groß" -> "klein")
        "VERB_PREP_CASE", // Verb + Preposition + Case (e.g., "warten" -> "auf" + "Akkusativ")
        "VERB_PREP_NOUN", // Verb + Preposition + Noun (e.g., "warten" -> "auf den Bus")
        "COLLOCATION", // Fixed expression (e.g., "eine Entscheidung treffen")
        "HAS_PART", // Has part (e.g., "Küche" -> "Tisch", "Herd")
        "PART_OF", // Is part of (e.g., "Tisch" -> "Küche")
        "HYPONYM", // Subtype (e.g., "Auto" -> "Fahrzeug")
        "HYPERNYM", // Supertype (e.g., "Fahrzeug" -> "Auto")
        "SEE_ALSO", // General "see also" connection

        // --- PROGRAMMING LANGUAGES (Concepts & Syntax) ---
        "IS_A", // Inheritance / Type (e.g., "List" -> "IEnumerable")
        "HAS_MEMBER", // Contains (e.g., "Class" -> "Method")
        "RETURNS", // Returns (e.g., "map" -> "Array")
        "ACCEPTS", // Accepts as argument (e.g., "map" -> "callback")
        "EQUIVALENT_IN", // Equivalent in another language (e.g., "map" -> "Select")
        "DEPRECATED_BY", // Replaced by (e.g., "WebClient" -> "HttpClient")
        "RELATED_ASYNC", // Async connection (e.g., "Promise" -> "async/await")
      ],
    },
    target: {
      type: String,
      required: true,
      trim: true,
    },
    targetLang: {
      type: String,
      default: null,
    },
    grammaticalCase: {
      type: String,
      default: null,
    },
    note: {
      type: String,
      default: null,
    },
  },
  { _id: false }, // Relations don't need their own unique ObjectId
);

/**
 * Represents a dictionary submission (word, term, or concept).
 * @typedef {Object} Submission
 * @property {mongoose.Types.ObjectId} submittedBy - User ID who submitted the entry.
 * @property {string} submittedByName - Cached user name for easy display.
 * @property {'natural'|'programming'} domain - The domain of the term.
 * @property {string} lang - The language code (e.g., 'de', 'uk', 'csharp').
 * @property {string} term - The actual word or concept.
 * @property {string} partOfSpeech - E.g., 'verb', 'noun', 'method'.
 * @property {Map<string, string>} translation - Translations to other languages.
 * @property {string} definition - Explanatory text.
 * @property {string[]} examples - Usage examples.
 * @property {string} sinceVersion - For programming (e.g., 'ES5').
 * @property {string} deprecatedIn - For programming (e.g., 'ES2020').
 * @property {Relation[]} relations - Array of connected concepts.
 * @property {'pending'|'approved'|'rejected'|'needs_info'} status - Moderation status.
 */
const submissionSchema = new mongoose.Schema(
  {
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    submittedByName: {
      type: String,
      required: true,
    },

    // Domain determines which relation types are available in the UI
    domain: {
      type: String,
      enum: ["natural", "programming"],
      default: "natural",
      required: true,
    },

    // Language code: 'de', 'uk', 'en', 'js', 'csharp', etc.
    lang: {
      type: String,
      required: true,
    },

    category: { type: String, default: "general" },

    term: {
      type: String,
      required: true,
      trim: true,
    },
    partOfSpeech: {
      type: String,
      default: null, // 'noun', 'verb', 'adjective', 'preposition'
    },

    // --- Grammar fields (universal) ---

    // German specifics
    gender: { type: String, default: null }, // 'der', 'die', 'das', 'die_pl'
    isReflexive: { type: Boolean, default: false }, // for verbs (sich)
    auxiliaryVerb: { type: String, default: null }, // haben | sein
    verbPreposition: { type: String, default: null }, // for verbs (auf, an, mit)
    grammaticalCase: { type: String, default: null }, // for verbs/prepositions (Akk, Dat, Gen)
    adjectiveDeclension: { type: String, default: null }, // for adjectives (stark, schwach, gemischt)

    // English specifics (future use)
    isIrregularVerb: { type: Boolean, default: false }, // go -> went -> gone
    pastSimple: { type: String, default: null }, // went
    pastParticiple: { type: String, default: null }, // gone
    isPhrasalVerb: { type: Boolean, default: false }, // give up

    // Common fields (mostly for German nouns/adjectives)
    genitiveSingular: { type: String, default: null }, // des Tisches
    nominativePlural: { type: String, default: null }, // die Tische
    comparative: { type: String, default: null }, // schneller
    superlative: { type: String, default: null }, // am schnellsten

    // E.g., { uk: 'радіти', en: 'to be glad' }
    translation: {
      type: Map,
      of: String,
      default: {},
    },

    definition: {
      type: String,
      default: null,
    },
    examples: {
      type: [String],
      default: [],
    },

    // Programming specific fields
    sinceVersion: {
      type: String,
      default: null,
    },
    deprecatedIn: {
      type: String,
      default: null,
    },

    // Can hold an unlimited number of relations (1, 3, 10...)
    relations: {
      type: [relationSchema],
      default: [],
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "needs_info"],
      default: "pending",
    },
  },
  { timestamps: true }, // Automatically adds createdAt and updatedAt
);

export default mongoose.model("Submission", submissionSchema);
