/**
 * Google Calendar Integration Service
 * Handles OAuth authentication and event creation
 */

import { google } from 'googleapis';

// Google Calendar API configuration
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || '';
const GOOGLE_REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3001/api/calendar/oauth/callback';
const GOOGLE_CALENDAR_ID = process.env.GOOGLE_CALENDAR_ID || 'primary';

// OAuth2 client
const oauth2Client = new google.auth.OAuth2(
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  GOOGLE_REDIRECT_URI
);

// Calendar API instance
const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

export interface BookingData {
  name: string;
  email: string;
  phone: string;
  caseType: string;
  notes?: string;
  date: Date;
  duration?: number; // in minutes, default 30
}

/**
 * Generate OAuth URL for Google Calendar authorization
 */
export function getAuthUrl(): string {
  const scopes = [
    'https://www.googleapis.com/auth/calendar',
    'https://www.googleapis.com/auth/calendar.events',
  ];

  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: scopes,
    prompt: 'consent', // Force to get refresh token
  });
}

/**
 * Exchange authorization code for tokens
 */
export async function getTokensFromCode(code: string) {
  const { tokens } = await oauth2Client.getToken(code);
  return tokens;
}

/**
 * Set credentials for OAuth client
 */
export function setCredentials(tokens: any) {
  oauth2Client.setCredentials(tokens);
}

/**
 * Create a calendar event for a consultation booking
 */
export async function createBookingEvent(booking: BookingData) {
  try {
    const startTime = booking.date;
    const endTime = new Date(startTime);
    endTime.setMinutes(endTime.getMinutes() + (booking.duration || 30));

    const event = {
      summary: `Consultation - ${booking.name}`,
      description: `
Case Type: ${booking.caseType}
Phone: ${booking.phone}
Email: ${booking.email}

Notes: ${booking.notes || 'None'}

---
Booked via DealFlow Virtual Assistant
      `.trim(),
      start: {
        dateTime: startTime.toISOString(),
        timeZone: 'America/New_York',
      },
      end: {
        dateTime: endTime.toISOString(),
        timeZone: 'America/New_York',
      },
      attendees: [
        { email: booking.email },
        { email: 'jasmelacosta@gmail.com' }, // Attorney email
      ],
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'email', minutes: 60 * 24 }, // 24 hours before
          { method: 'email', minutes: 60 }, // 1 hour before
          { method: 'popup', minutes: 15 }, // 15 minutes before
        ],
      },
      // Create Google Meet link automatically
      conferenceData: {
        createRequest: {
          requestId: `consultation-${Date.now()}`,
          conferenceSolutionKey: {
            type: 'hangoutsMeet',
          },
        },
      },
    };

    const response = await calendar.events.insert({
      calendarId: GOOGLE_CALENDAR_ID,
      requestBody: event,
      conferenceDataVersion: 1,
      sendUpdates: 'all', // Send invites to attendees
    });

    return {
      success: true,
      eventId: response.data.id,
      meetLink: response.data.conferenceData?.entryPoints?.[0]?.uri,
      htmlLink: response.data.htmlLink,
    };
  } catch (error) {
    console.error('Google Calendar API error:', error);
    throw error;
  }
}

/**
 * Get available time slots for a specific date
 */
export async function getAvailability(date: Date): Promise<{ time: string; available: boolean }[]> {
  try {
    const day = date.getDay();
    
    // No availability on Sunday
    if (day === 0) {
      return [];
    }
    
    // Business hours
    const startHour = day === 6 ? 10 : 9; // Saturday: 10-2, Weekdays: 9-6
    const endHour = day === 6 ? 14 : 18;
    
    // Get existing events for the day
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);
    
    const response = await calendar.events.list({
      calendarId: GOOGLE_CALENDAR_ID,
      timeMin: dayStart.toISOString(),
      timeMax: dayEnd.toISOString(),
      singleEvents: true,
      orderBy: 'startTime',
    });
    
    const existingEvents = response.data.items || [];
    
    // Generate slots and check availability
    const slots: { time: string; available: boolean }[] = [];
    
    for (let hour = startHour; hour < endHour; hour++) {
      for (const minute of [0, 30]) {
        const slotTime = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        const slotDateTime = new Date(date);
        slotDateTime.setHours(hour, minute, 0, 0);
        
        // Check if slot overlaps with existing event
        const isBooked = existingEvents.some(event => {
          if (!event.start?.dateTime || !event.end?.dateTime) return false;
          
          const eventStart = new Date(event.start.dateTime);
          const eventEnd = new Date(event.end.dateTime);
          const slotEnd = new Date(slotDateTime);
          slotEnd.setMinutes(slotEnd.getMinutes() + 30);
          
          return (
            (slotDateTime >= eventStart && slotDateTime < eventEnd) ||
            (slotEnd > eventStart && slotEnd <= eventEnd) ||
            (slotDateTime <= eventStart && slotEnd >= eventEnd)
          );
        });
        
        slots.push({ time: slotTime, available: !isBooked });
      }
    }
    
    return slots;
  } catch (error) {
    console.error('Error getting availability:', error);
    throw error;
  }
}

/**
 * Delete a calendar event
 */
export async function deleteEvent(eventId: string) {
  try {
    await calendar.events.delete({
      calendarId: GOOGLE_CALENDAR_ID,
      eventId,
      sendUpdates: 'all',
    });
    
    return { success: true };
  } catch (error) {
    console.error('Error deleting event:', error);
    throw error;
  }
}

/**
 * Update a calendar event
 */
export async function updateEvent(eventId: string, updates: Partial<BookingData>) {
  try {
    // Get existing event
    const existingEvent = await calendar.events.get({
      calendarId: GOOGLE_CALENDAR_ID,
      eventId,
    });
    
    // Prepare update
    const updatedEvent: any = { ...existingEvent.data };
    
    if (updates.name) {
      updatedEvent.summary = `Consultation - ${updates.name}`;
    }
    
    if (updates.date) {
      const endTime = new Date(updates.date);
      endTime.setMinutes(endTime.getMinutes() + (updates.duration || 30));
      
      updatedEvent.start = {
        dateTime: updates.date.toISOString(),
        timeZone: 'America/New_York',
      };
      updatedEvent.end = {
        dateTime: endTime.toISOString(),
        timeZone: 'America/New_York',
      };
    }
    
    if (updates.email || updates.phone || updates.caseType || updates.notes) {
      updatedEvent.description = `
Case Type: ${updates.caseType || existingEvent.data.description?.match(/Case Type: (.+)/)?.[1] || 'N/A'}
Phone: ${updates.phone || existingEvent.data.description?.match(/Phone: (.+)/)?.[1] || 'N/A'}
Email: ${updates.email || existingEvent.data.description?.match(/Email: (.+)/)?.[1] || 'N/A'}

Notes: ${updates.notes || existingEvent.data.description?.match(/Notes: (.+)/)?.[1] || 'None'}

---
Updated via DealFlow
      `.trim();
    }
    
    const response = await calendar.events.update({
      calendarId: GOOGLE_CALENDAR_ID,
      eventId,
      requestBody: updatedEvent,
      sendUpdates: 'all',
    });
    
    return {
      success: true,
      eventId: response.data.id,
      htmlLink: response.data.htmlLink,
    };
  } catch (error) {
    console.error('Error updating event:', error);
    throw error;
  }
}

/**
 * Send confirmation email using Google Calendar invite
 * (This happens automatically when attendees are added to the event)
 */
export async function sendConfirmationEmail(eventId: string) {
  // Google Calendar automatically sends invites when events are created with attendees
  // This function is a placeholder for any additional email logic
  console.log(`Confirmation email sent for event ${eventId}`);
}
