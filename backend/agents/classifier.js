const OpenAI = require("openai");

const ollama = new OpenAI({
  baseURL: process.env.OLLAMA_BASE_URL || "http://localhost:11434/v1",
  apiKey: "ollama", // required by the SDK's shape, but ignored by Ollama itself
});

const MODEL = process.env.OLLAMA_MODEL || "llama3.2";

const VALID_DOCUMENT_TYPES = [
  "electricity_bill",
  "diesel_invoice",
  "coal_invoice",
  "water_bill",
  "gas_bill",
  "unknown",
];

const CLASSIFIER_SYSTEM_PROMPT = `You are a document classifier for utility bills.
Classify the text below into exactly one of: electricity_bill, diesel_invoice, coal_invoice, water_bill, gas_bill, unknown.
Also identify the vendor or utility provider name if it is clearly identifiable in the text, otherwise use null.
Never guess a vendor name that is not actually present in the text.
Return ONLY a JSON object with exactly these keys, no extra commentary or markdown formatting:
{ "documentType": "...", "vendor": "..." or null, "confidence": a number between 0.0 and 1.0 }`;

async function classifyDocument(ocrText) {
  const response = await ollama.chat.completions.create({
    model: MODEL,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: CLASSIFIER_SYSTEM_PROMPT },
      { role: "user", content: ocrText },
    ],
  });

  const raw = response.choices[0].message.content;

  if (!raw) {
    throw new Error("Classifier returned an empty response");
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    throw new Error(`Classifier returned invalid JSON: ${raw}`);
  }

  const documentType = VALID_DOCUMENT_TYPES.includes(parsed.documentType)
    ? parsed.documentType
    : "unknown";

  const vendor =
    typeof parsed.vendor === "string" && parsed.vendor.trim()
      ? parsed.vendor.trim()
      : null;

  const confidence =
    typeof parsed.confidence === "number" ? parsed.confidence : null;

  return { documentType, vendor, confidence };
}

module.exports = { classifyDocument };