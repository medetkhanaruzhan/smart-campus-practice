export interface Booking {
  start: number;
  end: number;
}

export interface AvailabilityInput {
  currentTime: number;
  startTime: number;
  endTime: number;
  roomBlocked: boolean;
  existingBookings?: Booking[];
}

export type ReasonCode =
  | 'AVAILABLE'
  | 'ROOM_BLOCKED'
  | 'OVERLAPS_EXISTING'
  | 'EXCEEDS_MAX_DURATION'
  | 'START_BEFORE_NOW'
  | 'END_BEFORE_START'
  | 'OUT_OF_RANGE'
  | 'BLANK_INPUT'
  | 'UNKNOWN_REASON';

export interface AvailabilityResult {
  available: boolean;
  reason?: string;
  reasonCode?: ReasonCode;
}

export const EXISTING_BOOKING: Booking = { start: 600, end: 660 };

export const MAX_DURATION = 120;
export const MINUTES_IN_DAY = 1440;

export function minutesToHHMM(min: number): string {
  if (!Number.isFinite(min)) {
    return '';
  }
  const clamped = Math.max(0, Math.min(MINUTES_IN_DAY, Math.round(min)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

function validateTimeInputs(
  { currentTime, startTime, endTime }: AvailabilityInput,
): AvailabilityResult | null {
  const times = [currentTime, startTime, endTime];
  if (times.some(Number.isNaN)) {
    return { available: false, reason: 'Enter a value for every time field.', reasonCode: 'BLANK_INPUT' };
  }

  if (times.some((time) => !Number.isFinite(time) || time < 0 || time > MINUTES_IN_DAY)) {
    return { available: false, reason: 'Times must be between 0 and 1440 minutes.', reasonCode: 'OUT_OF_RANGE' };
  }

  if (times.some((time) => !Number.isInteger(time))) {
    return { available: false, reason: 'Times must be whole numbers between 0 and 1440 minutes.', reasonCode: 'OUT_OF_RANGE' };
  }

  return null;
}

export function checkAvailability(input: AvailabilityInput): AvailabilityResult {
  const invalidInput = validateTimeInputs(input);
  if (invalidInput) return invalidInput;

  const { currentTime, startTime: start, endTime: end, roomBlocked, existingBookings } = input;
  const bookings = existingBookings ?? [EXISTING_BOOKING];

  if (!(end > start)) {
    return { available: false, reason: 'End time must be later than start time.', reasonCode: 'END_BEFORE_START' };
  }

  if (!(start > currentTime)) {
    return { available: false, reason: 'Start time must be after the current time.', reasonCode: 'START_BEFORE_NOW' };
  }

  if (end - start > MAX_DURATION) {
    return { available: false, reason: 'Booking cannot exceed 120 minutes. Please select a shorter time interval.', reasonCode: 'EXCEEDS_MAX_DURATION' };
  }

  if (roomBlocked) {
    return { available: false, reason: 'Room is blocked.', reasonCode: 'ROOM_BLOCKED' };
  }

  for (const booking of bookings) {
    if (start < booking.end && end > booking.start) {
      return { available: false, reason: 'Requested time overlaps an existing booking.', reasonCode: 'OVERLAPS_EXISTING' };
    }
  }


  return { available: true, reasonCode: 'AVAILABLE' };
}

export interface ContractAvailabilityInput {
  startTime: number;
  duration: number;
  currentTime: number;
  roomBlocked: boolean;
  existingBookings?: Booking[];
}

export interface ContractAvailabilityOutput {
  available: boolean;
  reasonCode: ReasonCode;
  message: string;
}

/**
 * Compatibility adapter for the Practice #12 Common Contract, mapping duration
 * to endTime and delegating to the authoritative checkAvailability engine.
 */
export function checkAvailabilityContract(
  input: ContractAvailabilityInput,
): ContractAvailabilityOutput {
  const { startTime, duration, currentTime, roomBlocked, existingBookings } = input;

  if (typeof duration === 'number' && Number.isFinite(duration) && !Number.isInteger(duration)) {
    return {
      available: false,
      reasonCode: 'OUT_OF_RANGE',
      message: 'Times must be whole numbers between 0 and 1440 minutes.',
    };
  }

  const endTime = startTime + duration;
  const res = checkAvailability({
    currentTime,
    startTime,
    endTime,
    roomBlocked,
    existingBookings,
  });

  return {
    available: res.available,
    reasonCode: res.reasonCode ?? 'UNKNOWN_REASON',
    message: res.reason ?? (res.available ? 'Available' : 'Unavailable'),
  };
}
