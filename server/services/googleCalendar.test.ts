import { jest } from '@jest/globals';

// Define types for mock functions to avoid 'never' errors
type MockInsertType = {
  mockRejectedValueOnce: (value: any) => void;
  mockResolvedValueOnce: (value: any) => void;
};

// Mock googleapis
const mockInsert = jest.fn() as unknown as MockInsertType;
jest.unstable_mockModule('googleapis', () => {
  return {
    google: {
      auth: {
        OAuth2: jest.fn().mockImplementation(() => {
          return {
            setCredentials: jest.fn(),
            generateAuthUrl: jest.fn(),
            getToken: jest.fn(),
          };
        }),
      },
      calendar: jest.fn().mockReturnValue({
        events: {
          insert: mockInsert,
          list: jest.fn(),
          delete: jest.fn(),
          update: jest.fn(),
          get: jest.fn(),
        },
      }),
    },
  };
});

describe('googleCalendar service', () => {
  let googleCalendar: any;

  beforeAll(async () => {
    googleCalendar = await import('./googleCalendar.js');
  });

  beforeEach(() => {
    jest.clearAllMocks();

    // Suppress console.error in tests
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  describe('createBookingEvent', () => {
    it('should throw error when Google Calendar API fails', async () => {
      const mockError = new Error('API Error');
      mockInsert.mockRejectedValueOnce(mockError);

      const bookingData = {
        name: 'John Doe',
        email: 'john@example.com',
        phone: '123-456-7890',
        caseType: 'Immigration',
        date: new Date('2023-01-01T10:00:00Z'),
      };

      await expect(googleCalendar.createBookingEvent(bookingData))
        .rejects
        .toThrow('API Error');

      expect(mockInsert as unknown as jest.Mock).toHaveBeenCalledTimes(1);
      expect(console.error).toHaveBeenCalledWith('Google Calendar API error:', mockError);
    });

    it('should successfully create a booking event', async () => {
      mockInsert.mockResolvedValueOnce({
        data: {
          id: 'event_id_123',
          htmlLink: 'https://calendar.google.com/event?eid=123',
          conferenceData: {
            entryPoints: [
              { uri: 'https://meet.google.com/abc-defg-hij' }
            ]
          }
        }
      });

      const bookingData = {
        name: 'John Doe',
        email: 'john@example.com',
        phone: '123-456-7890',
        caseType: 'Immigration',
        date: new Date('2023-01-01T10:00:00Z'),
      };

      const result = await googleCalendar.createBookingEvent(bookingData);

      expect(result).toEqual({
        success: true,
        eventId: 'event_id_123',
        meetLink: 'https://meet.google.com/abc-defg-hij',
        htmlLink: 'https://calendar.google.com/event?eid=123',
      });
      expect(mockInsert as unknown as jest.Mock).toHaveBeenCalledTimes(1);
    });
  });
});
