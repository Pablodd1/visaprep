import express from 'express';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// Mock calendar events storage - in production, use database
let calendarEvents: any[] = [
  {
    id: 'event-1',
    title: 'I-485 Interview - Maria Garcia',
    description: 'Adjustment of status interview',
    eventType: 'INTERVIEW',
    startTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    endTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000).toISOString(),
    location: 'USCIS Miami Field Office',
    isAllDay: false,
    clientId: '550e8400-e29b-41d4-a716-446655440000',
  },
  {
    id: 'event-2',
    title: 'Consultation - New Client',
    description: 'Initial consultation call',
    eventType: 'CONSULTATION',
    startTime: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
    endTime: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000 + 30 * 60 * 1000).toISOString(),
    location: 'Video Call',
    isAllDay: false,
  },
];

// Validation schema for calendar events
const CalendarEventSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  eventType: z.enum(['HEARING', 'INTERVIEW', 'FILING_DEADLINE', 'RFE_DUE', 'CONSULTATION', 'OTHER']),
  startTime: z.string().datetime(),
  endTime: z.string().datetime().optional(),
  location: z.string().optional(),
  isAllDay: z.boolean().default(false),
  clientId: z.string().optional(),
});

// Validation schema for booking
const BookingSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(1),
  caseType: z.string().min(1),
  notes: z.string().optional(),
  date: z.string().datetime(),
  time: z.string(),
  type: z.string().default('CONSULTATION'),
});

// GET /api/calendar/events - List events
router.get('/events', (req, res) => {
  const { start, end } = req.query;
  
  let events = calendarEvents;
  
  // Filter by date range if provided
  if (start && end) {
    const startDate = new Date(start as string);
    const endDate = new Date(end as string);
    
    events = events.filter(event => {
      const eventDate = new Date(event.startTime);
      return eventDate >= startDate && eventDate <= endDate;
    });
  }
  
  res.json({
    success: true,
    count: events.length,
    data: events,
  });
});

// GET /api/calendar/events/:id - Get single event
router.get('/events/:id', (req, res) => {
  const event = calendarEvents.find(e => e.id === req.params.id);
  
  if (!event) {
    return res.status(404).json({
      success: false,
      error: 'Event not found',
    });
  }
  
  res.json({
    success: true,
    data: event,
  });
});

// POST /api/calendar/events - Create event
router.post('/events', (req, res) => {
  try {
    const data = CalendarEventSchema.parse(req.body);
    
    const newEvent = {
      id: uuidv4(),
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    calendarEvents.push(newEvent);
    
    res.status(201).json({
      success: true,
      data: newEvent,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : 'Invalid event data',
    });
  }
});

// PUT /api/calendar/events/:id - Update event
router.put('/events/:id', (req, res) => {
  const index = calendarEvents.findIndex(e => e.id === req.params.id);
  
  if (index === -1) {
    return res.status(404).json({
      success: false,
      error: 'Event not found',
    });
  }
  
  try {
    const data = CalendarEventSchema.partial().parse(req.body);
    
    calendarEvents[index] = {
      ...calendarEvents[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    
    res.json({
      success: true,
      data: calendarEvents[index],
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : 'Invalid event data',
    });
  }
});

// DELETE /api/calendar/events/:id - Delete event
router.delete('/events/:id', (req, res) => {
  const index = calendarEvents.findIndex(e => e.id === req.params.id);
  
  if (index === -1) {
    return res.status(404).json({
      success: false,
      error: 'Event not found',
    });
  }
  
  calendarEvents.splice(index, 1);
  
  res.json({
    success: true,
    message: 'Event deleted',
  });
});

// POST /api/calendar/book - Book a consultation
router.post('/book', async (req, res) => {
  try {
    const data = BookingSchema.parse(req.body);
    
    // Create date objects
    const bookingDate = new Date(data.date);
    const [hours, minutes] = data.time.split(':').map(Number);
    bookingDate.setHours(hours, minutes, 0, 0);
    
    const endTime = new Date(bookingDate);
    endTime.setMinutes(endTime.getMinutes() + 30); // 30-min consultation
    
    // Create the event
    const newEvent = {
      id: uuidv4(),
      title: `Consultation - ${data.name}`,
      description: `Case Type: ${data.caseType}\nPhone: ${data.phone}\nEmail: ${data.email}\n\nNotes: ${data.notes || 'None'}`,
      eventType: 'CONSULTATION',
      startTime: bookingDate.toISOString(),
      endTime: endTime.toISOString(),
      location: 'Video Call (link to be sent)',
      isAllDay: false,
      bookingData: data,
      createdAt: new Date().toISOString(),
    };
    
    calendarEvents.push(newEvent);
    
    // TODO: Integrate with Google Calendar API
    // TODO: Send confirmation email
    // TODO: Send admin notification
    
    res.status(201).json({
      success: true,
      message: 'Booking confirmed',
      data: {
        eventId: newEvent.id,
        date: bookingDate.toISOString(),
        time: data.time,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : 'Invalid booking data',
    });
  }
});

// GET /api/calendar/availability - Get available time slots
router.get('/availability', (req, res) => {
  const { date } = req.query;
  
  if (!date) {
    return res.status(400).json({
      success: false,
      error: 'Date parameter required',
    });
  }
  
  const requestedDate = new Date(date as string);
  const day = requestedDate.getDay();
  
  // No availability on Sunday
  if (day === 0) {
    return res.json({
      success: true,
      data: [],
    });
  }
  
  // Generate time slots
  const slots: { time: string; available: boolean }[] = [];
  const startHour = day === 6 ? 10 : 9; // Saturday: 10-2, Weekdays: 9-6
  const endHour = day === 6 ? 14 : 18;
  
  for (let hour = startHour; hour < endHour; hour++) {
    const time1 = `${hour.toString().padStart(2, '0')}:00`;
    const time2 = `${hour.toString().padStart(2, '0')}:30`;
    
    // Check if slot is already booked
    const slotDate1 = new Date(requestedDate);
    slotDate1.setHours(hour, 0, 0, 0);
    
    const slotDate2 = new Date(requestedDate);
    slotDate2.setHours(hour, 30, 0, 0);
    
    const isBooked1 = calendarEvents.some(event => {
      const eventStart = new Date(event.startTime);
      return eventStart.getTime() === slotDate1.getTime();
    });
    
    const isBooked2 = calendarEvents.some(event => {
      const eventStart = new Date(event.startTime);
      return eventStart.getTime() === slotDate2.getTime();
    });
    
    slots.push({ time: time1, available: !isBooked1 });
    slots.push({ time: time2, available: !isBooked2 });
  }
  
  res.json({
    success: true,
    data: slots,
  });
});

export default router;
