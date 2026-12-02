import { describe, it, expect } from 'vitest';
import {
  checkAvailability,
  EXISTING_BOOKING,
  MAX_DURATION,
  MINUTES_IN_DAY,
} from '@/lib/availability';

const NOW = 540;
const DEFAULT_BOOKINGS = [{ start: 600, end: 660 }];

describe('Smart Campus Room Availability — checkAvailability', () => {
  // AC1: 0 <= start < end <= 1440, start > now
  it('T01: start=660, end=720 -> available (no overlap, valid range)', () => {
    const result = checkAvailability({
      currentTime: NOW,
      startTime: 660,
      endTime: 720,
      roomBlocked: false,
      existingBookings: DEFAULT_BOOKINGS,
    });
    expect(result.available).toBe(true);
    expect(result.reason).toBeUndefined();
  });

  // AC1: start must be strictly after now
  it('T02: start=540 equals now -> unavailable (start must be after current time)', () => {
    const result = checkAvailability({
      currentTime: NOW,
      startTime: 540,
      endTime: 570,
      roomBlocked: false,
      existingBookings: DEFAULT_BOOKINGS,
    });
    expect(result.available).toBe(false);
    expect(result.reason).toBe('Start time must be after the current time.');
  });

  // AC1: end must be greater than start
  it('T03: start=720, end=720 -> unavailable (end equals start)', () => {
    const result = checkAvailability({
      currentTime: NOW,
      startTime: 720,
      endTime: 720,
      roomBlocked: false,
      existingBookings: DEFAULT_BOOKINGS,
    });
    expect(result.available).toBe(false);
    expect(result.reason).toBe('End time must be later than start time.');
  });

  // AC1: end must be greater than start
  it('T04: start=750, end=720 -> unavailable (end before start)', () => {
    const result = checkAvailability({
      currentTime: NOW,
      startTime: 750,
      endTime: 720,
      roomBlocked: false,
      existingBookings: DEFAULT_BOOKINGS,
    });
    expect(result.available).toBe(false);
    expect(result.reason).toBe('End time must be later than start time.');
  });

  // AC1: end must be <= 1440
  it('T05: start=1380, end=1441 -> unavailable (end exceeds 1440)', () => {
    const result = checkAvailability({
      currentTime: NOW,
      startTime: 1380,
      endTime: 1441,
      roomBlocked: false,
      existingBookings: DEFAULT_BOOKINGS,
    });
    expect(result.available).toBe(false);
    expect(result.reason).toBe('Times must be between 0 and 1440 minutes.');
  });

  // AC2: exactly 120 minutes is allowed
  it('T06: start=720, end=840 -> available (exactly 120 min)', () => {
    const result = checkAvailability({
      currentTime: NOW,
      startTime: 720,
      endTime: 840,
      roomBlocked: false,
      existingBookings: DEFAULT_BOOKINGS,
    });
    expect(result.available).toBe(true);
    expect(result.reason).toBeUndefined();
  });

  // AC2: over 120 minutes is rejected
  it('T07: start=720, end=841 -> unavailable (exceeds 120 min)', () => {
    const result = checkAvailability({
      currentTime: NOW,
      startTime: 720,
      endTime: 841,
      roomBlocked: false,
      existingBookings: DEFAULT_BOOKINGS,
    });
    expect(result.available).toBe(false);
    expect(result.reason).toBe('Booking cannot exceed 120 minutes. Please select a shorter time interval.');
  });

  // AC4: touching the start of an existing booking is allowed
  it('T08: start=570, end=600 -> available (touches existing booking start)', () => {
    const result = checkAvailability({
      currentTime: NOW,
      startTime: 570,
      endTime: 600,
      roomBlocked: false,
      existingBookings: DEFAULT_BOOKINGS,
    });
    expect(result.available).toBe(true);
    expect(result.reason).toBeUndefined();
  });

  // AC4: overlap with existing booking is rejected
  it('T09: start=630, end=690 -> unavailable (overlaps 600-660)', () => {
    const result = checkAvailability({
      currentTime: NOW,
      startTime: 630,
      endTime: 690,
      roomBlocked: false,
      existingBookings: DEFAULT_BOOKINGS,
    });
    expect(result.available).toBe(false);
    expect(result.reason).toBe('Requested time overlaps an existing booking.');
  });

  // AC4: request fully containing an existing booking is rejected
  it('T10: start=570, end=690 -> unavailable (contains existing 600-660)', () => {
    const result = checkAvailability({
      currentTime: NOW,
      startTime: 570,
      endTime: 690,
      roomBlocked: false,
      existingBookings: DEFAULT_BOOKINGS,
    });
    expect(result.available).toBe(false);
    expect(result.reason).toBe('Requested time overlaps an existing booking.');
  });

  // AC4: request inside an existing booking is rejected
  it('T11: start=615, end=645 -> unavailable (inside existing 600-660)', () => {
    const result = checkAvailability({
      currentTime: NOW,
      startTime: 615,
      endTime: 645,
      roomBlocked: false,
      existingBookings: DEFAULT_BOOKINGS,
    });
    expect(result.available).toBe(false);
    expect(result.reason).toBe('Requested time overlaps an existing booking.');
  });

  // AC4: request exactly matching an existing booking is rejected
  it('T12: start=600, end=660 -> unavailable (exact match of existing booking)', () => {
    const result = checkAvailability({
      currentTime: NOW,
      startTime: 600,
      endTime: 660,
      roomBlocked: false,
      existingBookings: DEFAULT_BOOKINGS,
    });
    expect(result.available).toBe(false);
    expect(result.reason).toBe('Requested time overlaps an existing booking.');
  });

  // AC3: blocked room is unavailable
  it('T13: blocked=true -> unavailable (room is blocked)', () => {
    const result = checkAvailability({
      currentTime: NOW,
      startTime: 660,
      endTime: 720,
      roomBlocked: true,
      existingBookings: DEFAULT_BOOKINGS,
    });
    expect(result.available).toBe(false);
    expect(result.reason).toBe('Room is blocked.');
  });

  // AC4: empty bookings list means no overlap possible
  it('T14: bookings=[], start=615, end=645 -> available (no existing bookings)', () => {
    const result = checkAvailability({
      currentTime: NOW,
      startTime: 615,
      endTime: 645,
      roomBlocked: false,
      existingBookings: [],
    });
    expect(result.available).toBe(true);
    expect(result.reason).toBeUndefined();
  });

  // AC5: existing booking data remains unchanged after checking
  it('T15: existing bookings remain unchanged after checking availability', () => {
    const bookings = [{ start: 600, end: 660 }];
    const snapshot = bookings.map((b) => ({ ...b }));
    checkAvailability({
      currentTime: NOW,
      startTime: 660,
      endTime: 720,
      roomBlocked: false,
      existingBookings: bookings,
    });
    expect(bookings).toEqual(snapshot);
    expect(bookings[0].start).toBe(600);
    expect(bookings[0].end).toBe(660);
    expect(bookings.length).toBe(1);
  });

  // AC1: boundary — start just after now is valid
  it('T16: start=541, end=542 -> available (minimum valid window after now)', () => {
    const result = checkAvailability({
      currentTime: NOW,
      startTime: 541,
      endTime: 542,
      roomBlocked: false,
      existingBookings: DEFAULT_BOOKINGS,
    });
    expect(result.available).toBe(true);
    expect(result.reason).toBeUndefined();
  });

  // AC4: all existing bookings must be checked — second booking causes rejection
  it('T17: two bookings, request=930-990 overlaps second (900-960) -> unavailable', () => {
    const result = checkAvailability({
      currentTime: NOW,
      startTime: 930,
      endTime: 990,
      roomBlocked: false,
      existingBookings: [
        { start: 600, end: 660 },
        { start: 900, end: 960 },
      ],
    });
    expect(result.available).toBe(false);
    expect(result.reason).toBe('Requested time overlaps an existing booking.');
  });

  // AC1: boundary — last valid minute of the day
  it('T18: start=1439, end=1440, bookings=[] -> available (boundary at end of day)', () => {
    const result = checkAvailability({
      currentTime: NOW,
      startTime: 1439,
      endTime: 1440,
      roomBlocked: false,
      existingBookings: [],
    });
    expect(result.available).toBe(true);
    expect(result.reason).toBeUndefined();
  });

  // AC4: request touching two adjacent bookings on both sides is allowed
  it('T19: start=660, end=720, bookings=[600-660,720-780] -> available (touches both)', () => {
    const result = checkAvailability({
      currentTime: NOW,
      startTime: 660,
      endTime: 720,
      roomBlocked: false,
      existingBookings: [
        { start: 600, end: 660 },
        { start: 720, end: 780 },
      ],
    });
    expect(result.available).toBe(true);
    expect(result.reason).toBeUndefined();
  });

  // AC4: request between two non-adjacent bookings is allowed
  it('T20: start=720, end=780, bookings=[600-660,900-960] -> available (gap between two bookings)', () => {
    const result = checkAvailability({
      currentTime: NOW,
      startTime: 720,
      endTime: 780,
      roomBlocked: false,
      existingBookings: [
        { start: 600, end: 660 },
        { start: 900, end: 960 },
      ],
    });
    expect(result.available).toBe(true);
    expect(result.reason).toBeUndefined();
  });

  // AC5: module-level fictional booking data and constants remain unchanged
  it('AC5: EXISTING_BOOKING, MAX_DURATION, MINUTES_IN_DAY remain at expected values', () => {
    expect(EXISTING_BOOKING.start).toBe(600);
    expect(EXISTING_BOOKING.end).toBe(660);
    expect(MAX_DURATION).toBe(120);
    expect(MINUTES_IN_DAY).toBe(1440);
  });

  it('BUG-B: should not modify the original bookings array', () => {
    const existingBookings = [
      { start: 600, end: 660 },
      { start: 720, end: 780 },
      { start: 900, end: 960 },
    ];

    const originalBookings = [...existingBookings];

    checkAvailability({
      currentTime: 500,
      startTime: 800,
      endTime: 850,
      roomBlocked: false,
      existingBookings,
    });

    expect(existingBookings).toEqual(originalBookings);
  });
});

describe('R1 — invalid time input is reported, not clamped', () => {
  const base = { currentTime: NOW, endTime: 720, roomBlocked: false, existingBookings: DEFAULT_BOOKINGS };

  it('blank start time is unavailable with a blank-field message', () => {
    const result = checkAvailability({ ...base, startTime: NaN });
    expect(result.available).toBe(false);
    expect(result.reason).toBe('Enter a value for every time field.');
  });

  it('negative start time (-50) reports the range message', () => {
    const result = checkAvailability({ ...base, startTime: -50 });
    expect(result.available).toBe(false);
    expect(result.reason).toBe('Times must be between 0 and 1440 minutes.');
  });

  it('end time above 1440 (1500) reports the range message', () => {
    const result = checkAvailability({ ...base, startTime: 660, endTime: 1500 });
    expect(result.available).toBe(false);
    expect(result.reason).toBe('Times must be between 0 and 1440 minutes.');
  });
});

