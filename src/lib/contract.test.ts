import { describe, it, expect } from 'vitest';
import { checkAvailabilityContract } from '@/lib/availability';

const BENCHMARK_NOW = 540; // 09:00 AM
const BENCHMARK_BOOKINGS = [{ start: 600, end: 660 }]; // Room A-204: 10:00 AM - 11:00 AM

describe('Practice #12 Common Contract — checkAvailabilityContract (T1–T8)', () => {
  it('T1: Valid free interval -> available=true, reasonCode=AVAILABLE', () => {
    const res = checkAvailabilityContract({
      startTime: 660,
      duration: 60,
      currentTime: BENCHMARK_NOW,
      roomBlocked: false,
      existingBookings: BENCHMARK_BOOKINGS,
    });
    expect(res).toEqual({
      available: true,
      reasonCode: 'AVAILABLE',
      message: 'Available',
    });
  });

  it('T2: Overlapping reservation -> available=false, reasonCode=OVERLAPS_EXISTING', () => {
    const res = checkAvailabilityContract({
      startTime: 630,
      duration: 60,
      currentTime: BENCHMARK_NOW,
      roomBlocked: false,
      existingBookings: BENCHMARK_BOOKINGS,
    });
    expect(res).toEqual({
      available: false,
      reasonCode: 'OVERLAPS_EXISTING',
      message: 'Requested time overlaps an existing booking.',
    });
  });

  it('T3: Blocked room -> available=false, reasonCode=ROOM_BLOCKED', () => {
    const res = checkAvailabilityContract({
      startTime: 660,
      duration: 60,
      currentTime: BENCHMARK_NOW,
      roomBlocked: true,
      existingBookings: BENCHMARK_BOOKINGS,
    });
    expect(res).toEqual({
      available: false,
      reasonCode: 'ROOM_BLOCKED',
      message: 'Room is blocked.',
    });
  });

  it('T4: Zero-minute duration -> available=false, reasonCode=END_BEFORE_START', () => {
    const res = checkAvailabilityContract({
      startTime: 660,
      duration: 0,
      currentTime: BENCHMARK_NOW,
      roomBlocked: false,
      existingBookings: BENCHMARK_BOOKINGS,
    });
    expect(res).toEqual({
      available: false,
      reasonCode: 'END_BEFORE_START',
      message: 'End time must be later than start time.',
    });
  });

  it('T5: Duration of 121 minutes -> available=false, reasonCode=EXCEEDS_MAX_DURATION', () => {
    const res = checkAvailabilityContract({
      startTime: 660,
      duration: 121,
      currentTime: BENCHMARK_NOW,
      roomBlocked: false,
      existingBookings: BENCHMARK_BOOKINGS,
    });
    expect(res).toEqual({
      available: false,
      reasonCode: 'EXCEEDS_MAX_DURATION',
      message: 'Booking cannot exceed 120 minutes. Please select a shorter time interval.',
    });
  });

  it('T6: Start time in the past -> available=false, reasonCode=START_BEFORE_NOW', () => {
    const res = checkAvailabilityContract({
      startTime: 500,
      duration: 60,
      currentTime: BENCHMARK_NOW,
      roomBlocked: false,
      existingBookings: BENCHMARK_BOOKINGS,
    });
    expect(res).toEqual({
      available: false,
      reasonCode: 'START_BEFORE_NOW',
      message: 'Start time must be after the current time.',
    });
  });

  it('T7: Adjacent non-overlapping interval -> available=true, reasonCode=AVAILABLE', () => {
    const res = checkAvailabilityContract({
      startTime: 541,
      duration: 59, // ends at 600, touching start of [600, 660]
      currentTime: BENCHMARK_NOW,
      roomBlocked: false,
      existingBookings: BENCHMARK_BOOKINGS,
    });
    expect(res).toEqual({
      available: true,
      reasonCode: 'AVAILABLE',
      message: 'Available',
    });
  });

  it('T8: Existing booking data remains unchanged after availability check', () => {
    const bookings = [{ start: 600, end: 660 }];
    const snapshot = bookings.map((b) => ({ ...b }));

    const res = checkAvailabilityContract({
      startTime: 660,
      duration: 60,
      currentTime: BENCHMARK_NOW,
      roomBlocked: false,
      existingBookings: bookings,
    });

    expect(res.available).toBe(true);
    expect(bookings).toEqual(snapshot);
    expect(bookings).toHaveLength(1);
  });

  it('T09: Fractional start time -> available=false, reasonCode=OUT_OF_RANGE', () => {
    const res = checkAvailabilityContract({
      startTime: 660.5,
      duration: 60,
      currentTime: BENCHMARK_NOW,
      roomBlocked: false,
      existingBookings: BENCHMARK_BOOKINGS,
    });
    expect(res).toEqual({
      available: false,
      reasonCode: 'OUT_OF_RANGE',
      message: 'Times must be whole numbers between 0 and 1440 minutes.',
    });
  });

  it('T13: Exactly 120-minute duration -> available=true, reasonCode=AVAILABLE', () => {
    const res = checkAvailabilityContract({
      startTime: 660,
      duration: 120,
      currentTime: BENCHMARK_NOW,
      roomBlocked: false,
      existingBookings: BENCHMARK_BOOKINGS,
    });
    expect(res).toEqual({
      available: true,
      reasonCode: 'AVAILABLE',
      message: 'Available',
    });
  });
});
