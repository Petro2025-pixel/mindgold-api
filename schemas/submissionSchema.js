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
    partOfSpeech: { type: "string" },
    gender: { type: "string", enum: ["der", "die", "das", "die_pl"] },
    translation: { type: "object" },
    definition: { type: "string" },
    examples: { type: "array", items: { type: "string" } },
    sinceVersion: { type: "string" },
    deprecatedIn: { type: "string" },
    relations: { type: "array" },
    category: { type: "string" },
  },
  required: ["lang", "term"],
  additionalProperties: false,
};
