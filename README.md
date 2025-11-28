# Heartbeat Monitoring System

A simple heartbeat monitoring system that tracks service heartbeats and triggers alerts when a service misses consecutive expected heartbeats.

## Overview

This system monitors heartbeat events from various services and detects when a service fails to send heartbeats at expected intervals. When a service misses a configurable number of consecutive heartbeats, the system triggers an alert.

## Features

- Processes heartbeat events from multiple services
- Handles unordered events by sorting them chronologically per service
- Gracefully handles malformed events (missing fields, invalid timestamps)
- Configurable heartbeat interval and allowed misses threshold
- Comprehensive test suite covering edge cases

## Setup

1. Ensure you have Node.js installed (version 14 or higher):
   ```bash
   node --version
   ```

2. Use yarn or npm install if you want to download prettier otherwise the project has no external dependencies

## Running the Main Solution

To run the heartbeat monitoring system on the provided events.json file:

```bash
node main.js
```

Or using yarn:

```bash
yarn start
```

### Configuration

The main configuration parameters are set in `main.js`:

- **EXPECTED_INTERVAL_SECONDS**: The expected time between heartbeats (default: 60 seconds / 1 minute)
- **ALLOWED_MISSES**: Number of consecutive missed heartbeats before triggering an alert (default: 3)

You can modify these values in the `main.js` file to adjust the monitoring behavior.

### Output

The program will display:
1. Number of events loaded
2. Alerts generated (if any)

## Running Tests

To run the comprehensive test suite:

```bash
node test.js
```

Or using npm:

```bash
yarn test
```

### Test Cases Included

The test suite includes all required test cases:

1. **Working Alert Case**: Verifies that alerts are triggered when a service misses 3 consecutive heartbeats
2. **Near-Miss Case**: Confirms no alert is triggered when only 2 heartbeats are missed
3. **Unordered Input**: Tests that the system correctly handles events that arrive out of chronological order
4. **Malformed Events**: Ensures the system gracefully handles invalid events without crashing


## Implementation Details

### Event Validation

The system validates each event for:
- Valid object structure
- Presence of required fields (`service` and `timestamp`)
- Valid ISO 8601 timestamp format

Invalid events are skipped without affecting processing of valid events.

### Alert Logic

1. Events are grouped by service
2. Each service's events are sorted chronologically
3. The system tracks expected heartbeat times based on the configured interval
4. When the actual heartbeat arrives later than expected, missed heartbeat counts are incremented
5. When consecutive misses reach the threshold, an alert is triggered
6. The counter resets after an alert or when a heartbeat arrives on time
