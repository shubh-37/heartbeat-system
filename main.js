const fs = require('fs');
const path = require('path');

const EXPECTED_INTERVAL_SECONDS = 60;
const ALLOWED_MISSES = 3;

function validateEvent(event) {
  if (!event || typeof event !== 'object') {
    return null;
  }

  if (!event.service || typeof event.service !== 'string') {
    return null;
  }

  if (!event.timestamp || typeof event.timestamp !== 'string') {
    return null;
  }

  const timestamp = new Date(event.timestamp);
  if (isNaN(timestamp.getTime())) {
    return null;
  }

  return {
    service: event.service,
    timestamp: timestamp
  };
}

function groupAndSortEvents(events) {
  const serviceEvents = {};

  for (const event of events) {
    const validEvent = validateEvent(event);

    if (validEvent) {
      if (!serviceEvents[validEvent.service]) {
        serviceEvents[validEvent.service] = [];
      }
      serviceEvents[validEvent.service].push(validEvent);
    }
  }

  for (const service in serviceEvents) {
    serviceEvents[service].sort((a, b) => a.timestamp - b.timestamp);
  }

  return serviceEvents;
}

function detectMissedHeartbeats(sortedEvents, expectedIntervalSeconds, allowedMisses) {
  if (sortedEvents.length === 0) {
    return [];
  }

  const alerts = [];
  let expectedTime = new Date(sortedEvents[0].timestamp.getTime() + expectedIntervalSeconds * 1000);

  for (let i = 1; i < sortedEvents.length; i++) {
    const currentEvent = sortedEvents[i];
    let missedCount = 0;

    while (currentEvent.timestamp.getTime() >= expectedTime.getTime() + expectedIntervalSeconds * 1000) {
      missedCount++;
      expectedTime = new Date(expectedTime.getTime() + expectedIntervalSeconds * 1000);
    }

    if (missedCount >= allowedMisses) {
      alerts.push({
        alert_at: expectedTime.toISOString()
      });
    }

    expectedTime = new Date(currentEvent.timestamp.getTime() + expectedIntervalSeconds * 1000);
  }

  return alerts;
}

function monitorHeartbeats(events, expectedIntervalSeconds, allowedMisses) {
  const serviceEvents = groupAndSortEvents(events);
  const allAlerts = [];

  for (const service in serviceEvents) {
    const alerts = detectMissedHeartbeats(serviceEvents[service], expectedIntervalSeconds, allowedMisses);

    for (const alert of alerts) {
      allAlerts.push({
        service: service,
        alert_at: alert.alert_at
      });
    }
  }

  return allAlerts;
}

function loadEvents(filePath) {
  try {
    const fileContent = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(fileContent);
  } catch (error) {
    console.error('Error loading events file:', error.message);
    process.exit(1);
  }
}

function main() {
  const eventsFilePath = path.join(__dirname, 'events.json');

  console.log('Starting heartbeat monitoring system');

  const events = loadEvents(eventsFilePath);
  console.log(`Loaded ${events.length} events from ${eventsFilePath}`);

  const alerts = monitorHeartbeats(events, EXPECTED_INTERVAL_SECONDS, ALLOWED_MISSES);

  if (alerts.length === 0) {
    console.log('No alerts triggered');
  } else {
    console.log('Alerts generated:');
    console.log(JSON.stringify(alerts, null, 2));
  }
}

module.exports = {
  monitorHeartbeats
};

main();
