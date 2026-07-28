const OpenAI = require("openai");

const ollama = new OpenAI({
  baseURL: process.env.OLLAMA_BASE_URL || "http://localhost:11434/v1",
  apiKey: "ollama",
});

const MODEL = process.env.OLLAMA_MODEL || "llama3.2";

const ELECTRICITY_FIELDS = [
  "utilityProvider",
  "consumerNumber",
  "accountNumber",
  "billingPeriod",
  "billDate",
  "dueDate",
  "unitsConsumedKwh",
  "contractDemandKw",
  "maximumDemandKw",
  "totalBillAmount",
  "gstAmount",
];

const EXTRACTION_SYSTEM_PROMPT = `You are a data extraction assistant for electricity utility bills.
Extract ONLY the following fields: ${ELECTRICITY_FIELDS.join(", ")}.
If a field is not clearly present in the text, set it to null — never guess, estimate, or infer a value that is not explicitly written in the text.
Respond with a JSON object ONLY. No explanation, no preamble, no markdown code fences, no text before or after the JSON.
Return exactly these keys, nothing else: ${ELECTRICITY_FIELDS.join(", ")}.`;

function normalizeValue(value) {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed === "" ? null : trimmed;
  }
  if (typeof value === "object" && value !== null) {
    // A field should never legitimately be a nested object (e.g., a model
    // returning { amount: 500 } instead of just 500) — treat this as
    // "not a usable value" rather than silently storing malformed shape.
    return null;
  }
  return value;
}

async function extract(ocrText) {
  const response = await ollama.chat.completions.create({
    model: MODEL,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: EXTRACTION_SYSTEM_PROMPT },
      { role: "user", content: `Bill text:\n"""\n${ocrText}\n"""` },
    ],
  });

  const raw = response.choices[0].message.content;
  if (!raw) {
    throw new Error("Electricity extractor returned an empty response");
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    throw new Error(`Electricity extractor returned invalid JSON: ${raw}`);
  }

  const extractedFields = {};
  for (const field of ELECTRICITY_FIELDS) {
    const value = field in parsed ? parsed[field] : null;
    extractedFields[field] = normalizeValue(value);
  }

  return extractedFields;
}

module.exports = { extract, ELECTRICITY_FIELDS };