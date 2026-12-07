/**
 * JSON Schema for validating new dictionary submissions.
 * Uses AJV (as in other routes).
 */
export const submissionSchema = {
  type: "object",
  properties: {
    domain: { type: "string", enum: ["natural", "programming"] },
    lang: { type: "string", minLength: 1 },
    term: { type: "string", minLength: 1 },
    category: { type: "string" },
    partOfSpeech: { type: "string" },

    // German specifics
    gender: { type: ["string", "null"] },
    isReflexive: { type: "boolean" },
    auxiliaryVerb: { type: ["string", "null"] },
    verbPreposition: { type: ["string", "null"] },
    grammaticalCase: { type: ["string", "null"] },
    adjectiveDeclension: { type: ["string", "null"] },

    // English specifics
    isIrregularVerb: { type: "boolean" },
    pastSimple: { type: ["string", "null"] },
    pastParticiple: { type: ["string", "null"] },
    isPhrasalVerb: { type: "boolean" },

    // Common fields
    genitiveSingular: { type: ["string", "null"] },
    nominativePlural: { type: ["string", "null"] },
    comparative: { type: ["string", "null"] },
    superlative: { type: ["string", "null"] },

    translation: { type: "object" },
    definition: { type: ["string", "null"] },
    examples: { type: "array", items: { type: "string" } },
    sinceVersion: { type: ["string", "null"] },
    deprecatedIn: { type: ["string", "null"] },
    relations: { type: "array" },
  },
  required: ["lang", "term"],
  additionalProperties: false,
};
