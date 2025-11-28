const { monitorHeartbeats } = require('./main');

function assertEqual(actual, expected, message) {
  const actualStr = JSON.stringify(actual);
  const expectedStr = JSON.stringify(expected);

  if (actualStr !== expectedStr) {
    console.error(`FAIL: ${message}`);
    console.error(`Expected: ${expectedStr}`);
    console.error(`Actual: ${actualStr}`);
    process.exit(1);
  } else {
    console.log(`PASS: ${message}`);
  }
}

function assertTrue(condition, message) {
  if (!condition) {
    console.error(`FAIL: ${message}`);
    process.exit(1);
  } else {
    console.log(`PASS: ${message}`);
  }
}

// Test case 1 - Working alert case (3 consecutive misses)
function testWorkingAlertCase() {
  console.log('Test 1: Working Alert Case');

  const events = [
    { service: 'email', timestamp: '2025-08-04T10:00:00Z' },
    { service: 'email', timestamp: '2025-08-04T10:01:00Z' },
    { service: 'email', timestamp: '2025-08-04T10:05:00Z' }
  ];

  const alerts = monitorHeartbeats(events, 60, 3);

  assertTrue(alerts.length > 0, 'Alert should be triggered');
  assertEqual(alerts[0].service, 'email', 'Alert should be for email service');

  console.log('Generated alerts:', JSON.stringify(alerts, null, 2));
}

// Test case 2 - Near-miss case (only 2 missed, no alert)
function testNearMissCase() {
  console.log('Test 2: Near-Miss Case (Only 2 Missed)');

  const events = [
    { service: 'sms', timestamp: '2025-08-04T10:00:00Z' },
    { service: 'sms', timestamp: '2025-08-04T10:01:00Z' },
    { service: 'sms', timestamp: '2025-08-04T10:04:00Z' }
  ];

  const alerts = monitorHeartbeats(events, 60, 3);

  assertEqual(alerts.length, 0, 'No alert should be triggered with only 2 misses');
  console.log('No alerts triggered (as expected)');
}

// Test case 3 - Unordered input
function testUnorderedInput() {
  console.log('Test 3: Unordered Input');

  const events = [
    { service: 'push', timestamp: '2025-08-04T10:06:00Z' },
    { service: 'push', timestamp: '2025-08-04T10:00:00Z' },
    { service: 'push', timestamp: '2025-08-04T10:02:00Z' },
    { service: 'push', timestamp: '2025-08-04T10:01:00Z' }
  ];

  const alerts = monitorHeartbeats(events, 60, 3);

  assertTrue(alerts.length > 0, 'Should handle unordered events correctly and trigger alert');
  assertEqual(alerts[0].service, 'push', 'Alert should be for push service');

  console.log('Generated alerts:', JSON.stringify(alerts, null, 2));
}

// Test case 4 - Malformed events
function testMalformedEvents() {
  console.log('Test 4: Malformed Events');

  const events = [
    { service: 'api', timestamp: '2025-08-04T10:00:00Z' },
    { service: 'api' },
    { timestamp: '2025-08-04T10:01:00Z' },
    { service: 'api', timestamp: 'not-a-real-timestamp' },
    { service: 'api', timestamp: '2025-08-04T10:01:00Z' },
    null,
    { service: 'api', timestamp: '2025-08-04T10:05:00Z' }
  ];

  let didNotCrash = true;
  try {
    const alerts = monitorHeartbeats(events, 60, 3);
    console.log('Successfully handled malformed events without crashing');
    console.log('Generated alerts:', JSON.stringify(alerts, null, 2));
  } catch (error) {
    didNotCrash = false;
    console.error('FAILED: Crashed on malformed events:', error.message);
  }

  assertTrue(didNotCrash, 'Should handle malformed events gracefully');
}

function runAllTests() {
  console.log('Running all tests...');
  testWorkingAlertCase();
  testNearMissCase();
  testUnorderedInput();
  testMalformedEvents();
  console.log('Completed all tests');
}

runAllTests();
