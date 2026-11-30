// Copy only the allowed keys from an object (protects against mass assignment,
// e.g. a client sending { owner: "someone else's id" }).
const pick = (obj, keys) =>
  keys.reduce((acc, key) => {
    if (obj[key] !== undefined) acc[key] = obj[key];
    return acc;
  }, {});

module.exports = pick;
