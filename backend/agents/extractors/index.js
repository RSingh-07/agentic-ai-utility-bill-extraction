const electricityExtractor = require("./electricityExtractor");

const EXTRACTOR_REGISTRY = {
  electricity_bill: electricityExtractor,
  // diesel_invoice: require("./dieselExtractor"),   ← future, one-line addition
  // coal_invoice: require("./coalExtractor"),        ← future, one-line addition
};

function getExtractorForType(documentType) {
  return EXTRACTOR_REGISTRY[documentType] || null;
}

module.exports = { EXTRACTOR_REGISTRY, getExtractorForType };