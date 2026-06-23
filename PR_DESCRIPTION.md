🧪 [testing improvement description] Add error handling tests for createBookingEvent

🎯 **What:**
Added unit tests for the `createBookingEvent` function in `server/services/googleCalendar.ts` to ensure robust error handling and verify the happy path. The tests address the previously missing coverage for error handling when the Google Calendar API fails.

📊 **Coverage:**
- **Error Condition:** Added a test simulating an API failure using mocked `googleapis` library, validating that the service accurately catches and throws the error.
- **Happy Path:** Also added a test for successful Google Calendar event creation, asserting the returned data formatting and properties match expectations.
- Improved testing configuration with proper `ts-jest` mapping and setup.

✨ **Result:**
Increased overall test coverage for the googleCalendar service. The application can now be verified against unexpected integration failures, giving higher confidence when refactoring.
