const { getDistance } = require('../utils/distance');
const { getCompatibleDonorGroups, isEligibleToDonate } = require('../utils/compatibility');

let testCount = 0;
let passedCount = 0;

function assert(condition, message) {
  testCount++;
  if (condition) {
    passedCount++;
    console.log(`✅ PASS: ${message}`);
  } else {
    console.error(`❌ FAIL: ${message}`);
  }
}

function runTests() {
  console.log('=== Running Blood Near Me Unit Tests ===\n');

  // --- 1. Test Haversine Distance Calculation ---
  console.log('Testing Distance Utility (Haversine Formula)...');
  // Distance between Empire State Building (40.748817, -73.985428) and Times Square (40.7580, -73.9855) is ~1.02 km
  const dist1 = getDistance(40.748817, -73.985428, 40.7580, -73.9855);
  assert(Math.abs(dist1 - 1.02) < 0.1, `Empire State to Times Square distance: ${dist1} km (expected ~1.02 km)`);

  // Same coordinates should have 0 distance
  const distZero = getDistance(12.9716, 77.5946, 12.9716, 77.5946);
  assert(distZero === 0, `Same coordinates should be 0 km: ${distZero}`);

  // Bangalore to Delhi (~1740 km)
  const dist2 = getDistance(12.9716, 77.5946, 28.6139, 77.2090);
  assert(Math.abs(dist2 - 1740) < 50, `Bangalore to Delhi distance: ${dist2} km (expected ~1740 km)`);

  console.log();

  // --- 2. Test Blood Compatibility Matrix ---
  console.log('Testing Blood Compatibility Matrix...');
  
  // O- can receive from O- only
  assert(JSON.stringify(getCompatibleDonorGroups('O-')) === JSON.stringify(['O-']), 'O- can only receive from O-');
  
  // AB+ can receive from all groups
  const abPlusCompatible = getCompatibleDonorGroups('AB+');
  assert(abPlusCompatible.length === 8, 'AB+ can receive from all 8 blood groups');
  assert(abPlusCompatible.includes('O-') && abPlusCompatible.includes('AB+'), 'AB+ list contains both O- and AB+');
  
  // A+ can receive from O-, O+, A-, A+
  const aPlusCompatible = getCompatibleDonorGroups('A+');
  assert(JSON.stringify(aPlusCompatible.sort()) === JSON.stringify(['A-', 'A+', 'O-', 'O+'].sort()), 'A+ can receive from O-, O+, A-, A+');

  console.log();

  // --- 3. Test Donation Eligibility Calculations ---
  console.log('Testing Donation Eligibility Logic (90/120 day rules)...');

  // No previous donation -> Eligible
  assert(isEligibleToDonate(null, 'MALE') === true, 'No previous donation makes male eligible');
  assert(isEligibleToDonate(null, 'FEMALE') === true, 'No previous donation makes female eligible');

  const today = new Date();
  
  // Male donated 80 days ago -> Not Eligible (needs 90 days)
  const maleRecent = new Date();
  maleRecent.setDate(today.getDate() - 80);
  assert(isEligibleToDonate(maleRecent, 'MALE') === false, 'Male who donated 80 days ago is NOT eligible');

  // Male donated 95 days ago -> Eligible
  const maleOld = new Date();
  maleOld.setDate(today.getDate() - 95);
  assert(isEligibleToDonate(maleOld, 'MALE') === true, 'Male who donated 95 days ago IS eligible');

  // Female donated 110 days ago -> Not Eligible (needs 120 days)
  const femaleRecent = new Date();
  femaleRecent.setDate(today.getDate() - 110);
  assert(isEligibleToDonate(femaleRecent, 'FEMALE') === false, 'Female who donated 110 days ago is NOT eligible');

  // Female donated 125 days ago -> Eligible
  const femaleOld = new Date();
  femaleOld.setDate(today.getDate() - 125);
  assert(isEligibleToDonate(femaleOld, 'FEMALE') === true, 'Female who donated 125 days ago IS eligible');

  console.log(`\n=== Tests Completed: ${passedCount}/${testCount} Passed ===`);
  if (passedCount !== testCount) {
    process.exit(1);
  }
}

if (require.main === module) {
  runTests();
}
