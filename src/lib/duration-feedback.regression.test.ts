// @vitest-environment jsdom
import { createElement } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from '@/App';
import {
  EXISTING_BOOKING,
  MAX_DURATION,
  MINUTES_IN_DAY,
  checkAvailability,
  checkAvailabilityContract,
} from '@/lib/availability';
import { ROOMS } from '@/lib/rooms';

const NOW = 540;
const BASE_BOOKINGS = [{ start: 600, end: 660 }];
const EXPECTED_DURATION_MESSAGE =
  'Booking cannot exceed 120 minutes. Please select a shorter time interval.';

afterEach(cleanup);

describe('Issue #2 — Duration Validation Feedback Regression Suite', () => {
  it('T1: rejects zero-minute duration when start and end times are identical', () => {
    const result = checkAvailability({
      currentTime: NOW,
      startTime: 660,
      endTime: 660,
      roomBlocked: false,
      existingBookings: BASE_BOOKINGS,
    });

    expect(result).toEqual({
      available: false,
      reasonCode: 'END_BEFORE_START',
      reason: 'End time must be later than start time.',
    });
  });

  it('T2: accepts a valid future booking of exactly 120 minutes in an unblocked room', () => {
    const result = checkAvailability({
      currentTime: NOW,
      startTime: 720,
      endTime: 840,
      roomBlocked: false,
      existingBookings: BASE_BOOKINGS,
    });

    expect(result).toEqual({
      available: true,
      reasonCode: 'AVAILABLE',
    });
  });

  it('T3: rejects a 121-minute booking with EXCEEDS_MAX_DURATION and the improved message', () => {
    const result = checkAvailability({
      currentTime: NOW,
      startTime: 720,
      endTime: 841,
      roomBlocked: false,
      existingBookings: BASE_BOOKINGS,
    });

    expect(result).toEqual({
      available: false,
      reasonCode: 'EXCEEDS_MAX_DURATION',
      reason: EXPECTED_DURATION_MESSAGE,
    });

    const contractResult = checkAvailabilityContract({
      startTime: 660,
      duration: 121,
      currentTime: NOW,
      roomBlocked: false,
      existingBookings: BASE_BOOKINGS,
    });

    expect(contractResult).toEqual({
      available: false,
      reasonCode: 'EXCEEDS_MAX_DURATION',
      message: EXPECTED_DURATION_MESSAGE,
    });
  });

  it('T4: rejects an overlapping booking with OVERLAPS_EXISTING', () => {
    const result = checkAvailability({
      currentTime: NOW,
      startTime: 630,
      endTime: 690,
      roomBlocked: false,
      existingBookings: BASE_BOOKINGS,
    });

    expect(result).toEqual({
      available: false,
      reasonCode: 'OVERLAPS_EXISTING',
      reason: 'Requested time overlaps an existing booking.',
    });
  });

  it('T5: rejects a blocked room with ROOM_BLOCKED', () => {
    const result = checkAvailability({
      currentTime: NOW,
      startTime: 720,
      endTime: 780,
      roomBlocked: true,
      existingBookings: [],
    });

    expect(result).toEqual({
      available: false,
      reasonCode: 'ROOM_BLOCKED',
      reason: 'Room is blocked.',
    });
  });

  it('T6: allows adjacent booking intervals touching existing booking boundaries', () => {
    const beforeBoundary = checkAvailability({
      currentTime: NOW,
      startTime: 570,
      endTime: 600,
      roomBlocked: false,
      existingBookings: BASE_BOOKINGS,
    });
    const afterBoundary = checkAvailability({
      currentTime: NOW,
      startTime: 660,
      endTime: 720,
      roomBlocked: false,
      existingBookings: BASE_BOOKINGS,
    });

    expect(beforeBoundary).toEqual({ available: true, reasonCode: 'AVAILABLE' });
    expect(afterBoundary).toEqual({ available: true, reasonCode: 'AVAILABLE' });
  });

  it('T7: preserves existing booking arrays, constants, and fictional room data without mutation', () => {
    const bookingsSnapshot = BASE_BOOKINGS.map((b) => ({ ...b }));
    const roomsSnapshot = structuredClone(ROOMS);

    checkAvailability({
      currentTime: NOW,
      startTime: 720,
      endTime: 841,
      roomBlocked: false,
      existingBookings: BASE_BOOKINGS,
    });

    expect(BASE_BOOKINGS).toEqual(bookingsSnapshot);
    expect(ROOMS).toEqual(roomsSnapshot);
    expect(EXISTING_BOOKING).toEqual({ start: 600, end: 660 });
    expect(MAX_DURATION).toBe(120);
    expect(MINUTES_IN_DAY).toBe(1440);
  });

  it('UI: displays the improved 121-minute validation message in the application result card', () => {
    render(createElement(App));
    fireEvent.click(screen.getByRole('button', { name: /Study Room A-204/ }));
    fireEvent.change(screen.getByLabelText('Start time (min since midnight)'), {
      target: { value: '660' },
    });
    fireEvent.change(screen.getByLabelText('End time (min since midnight)'), {
      target: { value: '781' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Check Availability' }));

    expect(screen.getByText('Unavailable')).toBeTruthy();
    expect(screen.getByText(EXPECTED_DURATION_MESSAGE)).toBeTruthy();
  });
});
