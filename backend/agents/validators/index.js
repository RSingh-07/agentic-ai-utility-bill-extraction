const electricityValidator = require("./electricityValidator");

const VALIDATOR_REGISTRY = {
  electricity_bill: electricityValidator,
  // diesel_invoice: require("./dieselValidator"),   ← future, one-line addition
  // coal_invoice: require("./coalValidator"),        ← future, one-line addition
};

function getValidatorForType(documentType) {
  return VALIDATOR_REGISTRY[documentType] || null;
}

module.exports = { VALIDATOR_REGISTRY, getValidatorForType };