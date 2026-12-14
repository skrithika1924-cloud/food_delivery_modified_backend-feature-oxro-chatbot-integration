import express from 'express';
import { initializeDocument, writeDocument } from '../data/supabaseStore.js';
import { syncDineoutBookingToSupabase } from '../data/supabaseTableSync.js';
import { discoveryData } from '../data/discoveryStore.js';

const router = express.Router();

let bookings = [];

export function getCancellationDeadline(date, timeSlot) {
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date || '');
  const timeMatch = /^(\d{1,2}):(\d{2})\s*(AM|PM)/i.exec(timeSlot || '');
  if (!dateMatch || !timeMatch) return null;

  const [, year, month, day] = dateMatch;
  const hour12 = Number(timeMatch[1]);
  let hour = hour12 % 12;
  const minute = Number(timeMatch[2]);
  if (hour12 < 1 || hour12 > 12 || minute > 59) return null;
  if (timeMatch[3].toUpperCase() === 'PM') hour += 12;

  const calendarDate = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (
    calendarDate.getUTCDate() !== Number(day) ||
    calendarDate.getUTCMonth() + 1 !== Number(month) ||
    calendarDate.getUTCFullYear() !== Number(year)
  ) {
    return null;
  }

  const reservationTime = new Date(`${year}-${month}-${day}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00+05:30`);
  return new Date(reservationTime.getTime() - 2 * 60 * 60 * 1000).toISOString();
}

function normalizePhone(phone) {
  return String(phone || '').replace(/\D/g, '');
}

export async function initializeDineoutBookings() {
  bookings = await initializeDocument('dineout_bookings', []);
}

// POST /api/dineout/create-order - Retained for older clients; reservations are free.
router.post('/create-order', (req, res) => {
  res.status(410).json({
    success: false,
    message: 'Dineout table reservations are free; payment is not required.'
  });
});

// GET /api/dineout - Get all dineout venues
router.get('/', (req, res) => {
  try {
    const { search } = req.query;
    let list = discoveryData.dineoutVenues;

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.cuisine.toLowerCase().includes(q) ||
          d.location.toLowerCase().includes(q)
      );
    }

    res.json({
      success: true,
      count: list.length,
      dineoutClubs: list
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/dineout/:id - Get specific dineout venue
router.get('/:id', (req, res) => {
  try {
    const venue = discoveryData.dineoutVenues.find((d) => d.id === req.params.id);

    if (!venue) {
      return res.status(404).json({
        success: false,
        message: `Dineout venue '${req.params.id}' not found`
      });
    }

    res.json({
      success: true,
      venue
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/dineout/book - Book a table
router.post('/book', async (req, res) => {
  try {
    const {
      restaurantName,
      restaurantId,
      guestName,
      guestPhone,
      guestCount,
      date,
      timeSlot,
      specialRequests
    } = req.body;

    if (!restaurantName || !guestName || !guestPhone) {
      return res.status(400).json({
        success: false,
        message: 'restaurantName, guestName, and guestPhone are required'
      });
    }

    const bookingId = `DINEOUT-${Math.floor(100000 + Math.random() * 900000)}`;
    const tableNumber = `T-${Math.floor(1 + Math.random() * 20)}`;

    const reservationDate = date || new Date().toISOString().split('T')[0];
    const reservationTime = timeSlot || '8:00 PM (Dinner)';
    const cancellationDeadlineAt = getCancellationDeadline(reservationDate, reservationTime);
    if (!cancellationDeadlineAt) {
      return res.status(400).json({
        success: false,
        message: 'A valid reservation date and time are required.'
      });
    }

    const booking = {
      bookingId,
      restaurantId: restaurantId || 'do-1',
      restaurantName,
      tableNumber,
      guestName,
      guestPhone,
      guestCount: guestCount || '2 Guests',
      date: reservationDate,
      timeSlot: reservationTime,
      cancellationDeadlineAt,
      specialRequests: specialRequests || '',
      status: 'CONFIRMED',
      discountOffer: 'Flat 50% Off via Dineout Club',
      platformFee: 0,
      totalPaid: 0,
      paymentMethod: 'free',
      razorpayPaymentId: '',
      razorpayOrderId: '',
      createdAt: new Date().toISOString()
    };

    bookings.unshift(booking);
    await writeDocument('dineout_bookings', bookings);
    await syncDineoutBookingToSupabase(booking);

    res.status(201).json({
      success: true,
      message: `Table confirmed at ${restaurantName}!`,
      booking
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/dineout/bookings/:bookingId/cancel - Cancel at least two hours before the reservation
router.post('/bookings/:bookingId/cancel', async (req, res) => {
  try {
    const booking = bookings.find((item) => item.bookingId === req.params.bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Reservation not found.' });
    }

    if (!req.body.guestPhone || normalizePhone(booking.guestPhone) !== normalizePhone(req.body.guestPhone)) {
      return res.status(403).json({ success: false, message: 'The reservation phone number does not match.' });
    }

    if (booking.status !== 'CONFIRMED') {
      return res.status(409).json({ success: false, message: 'This reservation is no longer active.' });
    }

    const cancellationDeadlineAt = booking.cancellationDeadlineAt ||
      getCancellationDeadline(booking.date, booking.timeSlot);
    if (!cancellationDeadlineAt || Date.now() > Date.parse(cancellationDeadlineAt)) {
      return res.status(409).json({
        success: false,
        message: 'Reservations can only be cancelled at least 2 hours before the scheduled time.'
      });
    }

    booking.status = 'CANCELLED';
    booking.cancelledAt = new Date().toISOString();
    booking.cancellationDeadlineAt = cancellationDeadlineAt;
    await writeDocument('dineout_bookings', bookings);
    await syncDineoutBookingToSupabase(booking);

    res.json({
      success: true,
      message: 'Your table reservation has been cancelled.',
      booking
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/dineout/bookings - View all user reservations
router.get('/bookings/all', (req, res) => {
  res.json({
    success: true,
    count: bookings.length,
    bookings
  });
});

export default router;
