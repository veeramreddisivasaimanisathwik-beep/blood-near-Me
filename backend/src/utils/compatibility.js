const COMPATIBILITY_MAP = {
  'O-': ['O-'],
  'O+': ['O-', 'O+'],
  'A-': ['O-', 'A-'],
  'A+': ['O-', 'O+', 'A-', 'A+'],
  'B-': ['O-', 'B-'],
  'B+': ['O-', 'O+', 'B-', 'B+'],
  'AB-': ['O-', 'A-', 'B-', 'AB-'],
  'AB+': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+']
};

/**
 * Returns list of donor blood groups compatible with the requested blood group.
 * @param {string} requestedBloodGroup The patient's requested blood group
 * @returns {string[]} List of donor blood groups
 */
function getCompatibleDonorGroups(requestedBloodGroup) {
  return COMPATIBILITY_MAP[requestedBloodGroup] || [];
}

/**
 * Calculates whether a donor is eligible to donate based on last donation date and gender.
 * Rules: 90 days for men, 120 days for women. Configurable.
 * @param {string|Date|null} lastDonationDate The date of last donation
 * @param {string} gender The donor's gender (MALE, FEMALE, OTHER)
 * @param {object} config Configurable day thresholds
 * @returns {boolean} True if eligible, false otherwise
 */
function isEligibleToDonate(lastDonationDate, gender, config = { maleDays: 90, femaleDays: 120 }) {
  if (!lastDonationDate) {
    return true; // Has never donated before, eligible!
  }

  const lastDate = new Date(lastDonationDate);
  if (isNaN(lastDate.getTime())) {
    return true; // Invalid date, assume eligible or default true
  }

  const today = new Date();
  const diffTime = today - lastDate;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  const requiredDays = gender === 'FEMALE' ? config.femaleDays : config.maleDays;

  return diffDays >= requiredDays;
}

module.exports = {
  COMPATIBILITY_MAP,
  getCompatibleDonorGroups,
  isEligibleToDonate
};
