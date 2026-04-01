import { getDatabase } from '../models/database.js';

const HOLD_MINUTES = 15;

function isValidSeatId(seatId) {
  if (typeof seatId !== 'string') return false;
  const parts = seatId.split('-');
  if (parts.length !== 2) return false;
  const row = Number(parts[0]);
  const col = Number(parts[1]);
  return Number.isInteger(row) && Number.isInteger(col) && row >= 1 && row <= 10 && col >= 1 && col <= 14;
}

async function cleanupExpiredHolds(db) {
  await db.run(
    `UPDATE bookings
     SET status = 'expired'
     WHERE status = 'held'
       AND expires_at IS NOT NULL
       AND datetime(expires_at) <= datetime('now')`
  );
}

function buildSessionKey(movieId, showDate, showTime, hallId) {
  return `${movieId}:${showDate}:${showTime}:${hallId}`;
}

export async function getSeatStatus(req, res) {
  try {
    const { movieId, date, time, hall } = req.query;
    if (!movieId || !date || !time || !hall) {
      return res.status(400).json({ error: 'movieId, date, time, hall are required' });
    }

    const db = await getDatabase();
    await cleanupExpiredHolds(db);

    const sessionKey = buildSessionKey(movieId, date, time, hall);
    const rows = await db.all(
      `SELECT seat_id, status
       FROM bookings
       WHERE session_key = ?
         AND (
           status = 'confirmed'
           OR (status = 'held' AND datetime(expires_at) > datetime('now'))
         )`,
      [sessionKey]
    );

    return res.json({
      sessionKey,
      seats: rows.map((row) => ({
        seatId: row.seat_id,
        status: row.status === 'confirmed' ? 'sold' : 'held'
      }))
    });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to load seat status' });
  }
}

export async function holdSeats(req, res) {
  try {
    const { movieId, date, time, hall, seats, sessionId } = req.body;
    if (!movieId || !date || !time || !hall || !Array.isArray(seats) || seats.length === 0 || !sessionId) {
      return res.status(400).json({ error: 'Invalid hold payload' });
    }

    if (!seats.every((seat) => isValidSeatId(seat.seatId) && ['standard', 'vip', 'child'].includes(seat.type))) {
      return res.status(400).json({ error: 'Invalid seats payload' });
    }

    const db = await getDatabase();
    await cleanupExpiredHolds(db);

    const sessionKey = buildSessionKey(movieId, date, time, hall);
    const seatIds = seats.map((seat) => seat.seatId);
    const placeholders = seatIds.map(() => '?').join(',');

    const taken = await db.all(
      `SELECT seat_id
       FROM bookings
       WHERE session_key = ?
         AND seat_id IN (${placeholders})
         AND (
           status = 'confirmed'
           OR (status = 'held' AND datetime(expires_at) > datetime('now'))
         )`,
      [sessionKey, ...seatIds]
    );

    if (taken.length > 0) {
      return res.status(409).json({
        error: 'Some seats are no longer available',
        takenSeatIds: taken.map((row) => row.seat_id)
      });
    }

    const expiresAt = new Date(Date.now() + HOLD_MINUTES * 60 * 1000).toISOString();
    for (const seat of seats) {
      await db.run(
        `INSERT INTO bookings
         (session_key, session_id, movie_id, show_date, show_time, hall_id, seat_id, ticket_type, status, expires_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'held', ?)`,
        [sessionKey, sessionId, movieId, date, time, hall, seat.seatId, seat.type, expiresAt]
      );
    }

    return res.json({ ok: true, expiresAt });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to hold seats' });
  }
}

export async function confirmHeldSeats(req, res) {
  try {
    const { movieId, date, time, hall, sessionId } = req.body;
    if (!movieId || !date || !time || !hall || !sessionId) {
      return res.status(400).json({ error: 'Invalid confirmation payload' });
    }

    const db = await getDatabase();
    await cleanupExpiredHolds(db);
    const sessionKey = buildSessionKey(movieId, date, time, hall);

    const heldSeats = await db.all(
      `SELECT id
       FROM bookings
       WHERE session_key = ?
         AND session_id = ?
         AND status = 'held'
         AND datetime(expires_at) > datetime('now')`,
      [sessionKey, sessionId]
    );

    if (heldSeats.length === 0) {
      return res.status(409).json({ error: 'No active held seats to confirm' });
    }

    await db.run(
      `UPDATE bookings
       SET status = 'confirmed', expires_at = NULL
       WHERE session_key = ?
         AND session_id = ?
         AND status = 'held'
         AND datetime(expires_at) > datetime('now')`,
      [sessionKey, sessionId]
    );

    return res.json({ ok: true });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to confirm seats' });
  }
}
