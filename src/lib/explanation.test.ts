// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { checkAvailability } from '@/lib/availability';
import {
  getAvailabilityExplanation,
  validateExplainInput,
  validateExplanation,
  countSentences,
  getDeterministicFallback,
  mapReasonToCode,
  type ExplainAvailabilityInput,
  type ReasonCode,
} from '@/lib/explanation';

describe('Explanation Module — Input Validation', () => {
  const baseInput: ExplainAvailabilityInput = {
    roomLabel: 'Study Room A-204',
    startTime: 660,
    endTime: 720,
    isAvailable: true,
    reasonCode: 'AVAILABLE',
  };

  it('accepts valid input', () => {
    const res = validateExplainInput(baseInput);
    expect(res.valid).toBe(true);
    expect(res.error).toBeUndefined();
  });

  it('rejects empty room label', () => {
    const res = validateExplainInput({ ...baseInput, roomLabel: '   ' });
    expect(res.valid).toBe(false);
    expect(res.error).toBe('Room label must be a non-empty string.');
  });

  it('rejects room label longer than 50 characters', () => {
    const res = validateExplainInput({ ...baseInput, roomLabel: 'A'.repeat(51) });
    expect(res.valid).toBe(false);
    expect(res.error).toBe('Room label cannot exceed 50 characters.');
  });

  it('rejects negative start time', () => {
    const res = validateExplainInput({ ...baseInput, startTime: -10 });
    expect(res.valid).toBe(false);
    expect(res.error).toBe('Start time must be a number between 0 and 1440.');
  });

  it('rejects end time greater than 1440', () => {
    const res = validateExplainInput({ ...baseInput, endTime: 1441 });
    expect(res.valid).toBe(false);
    expect(res.error).toBe('End time must be a number between 0 and 1440.');
  });

  it('rejects end time <= start time when isAvailable is true', () => {
    const res = validateExplainInput({ ...baseInput, startTime: 700, endTime: 700 });
    expect(res.valid).toBe(false);
    expect(res.error).toBe('End time cannot be less than or equal to start time when isAvailable is true.');
  });

  it('rejects non-boolean isAvailable', () => {
    const res = validateExplainInput({ ...baseInput, isAvailable: 'yes' as unknown as boolean });
    expect(res.valid).toBe(false);
    expect(res.error).toBe('isAvailable must be a boolean.');
  });

  it('rejects invalid reasonCode', () => {
    const res = validateExplainInput({ ...baseInput, reasonCode: 'RANDOM_CODE' as unknown as ReasonCode });
    expect(res.valid).toBe(false);
    expect(res.error).toBe('Invalid or missing reasonCode.');
  });

  it('rejects mismatch when isAvailable is true but reasonCode is not AVAILABLE', () => {
    const res = validateExplainInput({ ...baseInput, isAvailable: true, reasonCode: 'ROOM_BLOCKED' });
    expect(res.valid).toBe(false);
    expect(res.error).toBe('reasonCode must be AVAILABLE when isAvailable is true.');
  });

  it('rejects mismatch when isAvailable is false but reasonCode is AVAILABLE', () => {
    const res = validateExplainInput({ ...baseInput, isAvailable: false, reasonCode: 'AVAILABLE' });
    expect(res.valid).toBe(false);
    expect(res.error).toBe('reasonCode cannot be AVAILABLE when isAvailable is false.');
  });

  it('getAvailabilityExplanation throws an error on invalid input', async () => {
    await expect(
      getAvailabilityExplanation({ ...baseInput, roomLabel: '' })
    ).rejects.toThrow('Input validation failed');
  });
});

describe('Explanation Module — Core Scenarios', () => {
  it('1. Available room: returns student-friendly explanation matching deterministic availability', async () => {
    const input: ExplainAvailabilityInput = {
      roomLabel: 'Study Room A-204',
      startTime: 660,
      endTime: 720,
      isAvailable: true,
      reasonCode: 'AVAILABLE',
    };

    const res = await getAvailabilityExplanation(input);
    expect(res.source).toBe('mock-llm');
    expect(res.explanation).toContain('Study Room A-204');
    expect(res.explanation).toContain('11:00');
    expect(res.explanation).toContain('12:00');
    expect(countSentences(res.explanation)).toBeLessThanOrEqual(2);
  });

  it('2. Blocked room: returns explanation explaining why room cannot be reserved', async () => {
    const input: ExplainAvailabilityInput = {
      roomLabel: 'Study Room D-102',
      startTime: 600,
      endTime: 660,
      isAvailable: false,
      reasonCode: 'ROOM_BLOCKED',
    };

    const res = await getAvailabilityExplanation(input);
    expect(res.source).toBe('mock-llm');
    expect(res.explanation).toContain('Study Room D-102');
    expect(res.explanation.toLowerCase()).toContain('blocked');
    expect(countSentences(res.explanation)).toBeLessThanOrEqual(2);
  });

  it('3. Overlapping booking: returns explanation indicating scheduling conflict', async () => {
    const input: ExplainAvailabilityInput = {
      roomLabel: 'Study Room B-105',
      startTime: 720,
      endTime: 780,
      isAvailable: false,
      reasonCode: 'OVERLAPS_EXISTING',
    };

    const res = await getAvailabilityExplanation(input);
    expect(res.source).toBe('mock-llm');
    expect(res.explanation).toContain('Study Room B-105');
    expect(res.explanation.toLowerCase()).toContain('occupied');
    expect(countSentences(res.explanation)).toBeLessThanOrEqual(2);
  });
});

describe('Explanation Module — Robust Fallback Handling', () => {
  const baseInput: ExplainAvailabilityInput = {
    roomLabel: 'Study Room A-204',
    startTime: 660,
    endTime: 720,
    isAvailable: true,
    reasonCode: 'AVAILABLE',
  };

  it('4. Adapter failure: gracefully falls back to deterministic explanation', async () => {
    const res = await getAvailabilityExplanation(baseInput, { simulateError: true });
    expect(res.source).toBe('deterministic-fallback');
    expect(res.explanation).toBe(getDeterministicFallback(baseInput));
    expect(countSentences(res.explanation)).toBeLessThanOrEqual(2);
  });

  it('5. Timeout: falls back to deterministic explanation when adapter exceeds threshold', async () => {
    const res = await getAvailabilityExplanation(baseInput, {
      simulateTimeout: true,
      timeoutMs: 40,
    });
    expect(res.source).toBe('deterministic-fallback');
    expect(res.explanation).toBe(getDeterministicFallback(baseInput));
  });

  it('6. Empty output: falls back to deterministic explanation if adapter returns whitespace/empty', async () => {
    const res = await getAvailabilityExplanation(baseInput, { simulateEmpty: true });
    expect(res.source).toBe('deterministic-fallback');
    expect(res.explanation).toBe(getDeterministicFallback(baseInput));
  });

  it('7. Contradictory output: caught by validation and safely replaced with fallback', async () => {
    const res = await getAvailabilityExplanation(baseInput, { simulateContradiction: true });
    expect(res.source).toBe('deterministic-fallback');
    expect(res.explanation).toBe(getDeterministicFallback(baseInput));
  });

  it('8. Output with > 2 sentences is rejected and replaced with fallback', () => {
    const threeSentences = 'This is sentence one. This is sentence two. This is sentence three.';
    expect(validateExplanation(threeSentences, true)).toBe(false);
  });
});

describe('Explanation Module — Reason Mapping', () => {
  it('maps standard checkAvailability messages accurately', () => {
    expect(mapReasonToCode(undefined, true)).toBe('AVAILABLE');
    expect(mapReasonToCode('Room is blocked.', false)).toBe('ROOM_BLOCKED');
    expect(mapReasonToCode('Requested time overlaps an existing booking.', false)).toBe('OVERLAPS_EXISTING');
    expect(mapReasonToCode('Booking cannot exceed 120 minutes.', false)).toBe('EXCEEDS_MAX_DURATION');
    expect(mapReasonToCode('Start time must be after the current time.', false)).toBe('START_BEFORE_NOW');
    expect(mapReasonToCode('End time must be later than start time.', false)).toBe('END_BEFORE_START');
    expect(mapReasonToCode('Times must be between 0 and 1440 minutes.', false)).toBe('OUT_OF_RANGE');
    expect(mapReasonToCode('Enter a value for every time field.', false)).toBe('BLANK_INPUT');
  });
});

describe('Explanation UI Integration in App', () => {
  it('shows Explain Availability button after availability check, generates explanation on click, and clears on room/time change', async () => {
    const React = await import('react');
    const { render, screen, fireEvent, cleanup } = await import('@testing-library/react');
    const { default: App } = await import('@/App');

    render(React.createElement(App));

    // Select room A-204 and check availability
    fireEvent.click(screen.getByRole('button', { name: /Study Room A-204/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Check Availability' }));

    // Status is visible
    expect(screen.getByText('Available')).toBeTruthy();

    // Explain button is present
    const explainButton = screen.getByRole('button', { name: 'Explain Availability' });
    expect(explainButton).toBeTruthy();

    // Click Explain Availability
    fireEvent.click(explainButton);

    // AI Explanation section appears
    const aiSection = await screen.findByTestId('ai-explanation-section');
    expect(aiSection).toBeTruthy();
    expect(screen.getByText(/AI Explanation \(Simulated\)/i)).toBeTruthy();

    // Availability status remains visible
    expect(screen.getByText('Available')).toBeTruthy();

    // Changing time clears explanation
    fireEvent.change(screen.getByLabelText('Start time (min since midnight)'), {
      target: { value: '700' },
    });
    expect(screen.queryByTestId('ai-explanation-section')).toBeNull();

    cleanup();
  });

  it('F-01 Regression: discards in-flight explanation if room or time changes before it completes', async () => {
    const React = await import('react');
    const { render, screen, fireEvent, act, cleanup } = await import('@testing-library/react');
    const { default: App } = await import('@/App');

    render(React.createElement(App));

    // Check Study Room A-204
    fireEvent.click(screen.getByRole('button', { name: /Study Room A-204/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Check Availability' }));

    const explainButton = screen.getByRole('button', { name: 'Explain Availability' });
    expect(explainButton).toBeTruthy();

    // Start explanation request (async)
    fireEvent.click(explainButton);

    // While explanation is in flight, immediately switch room to B-105
    fireEvent.click(screen.getByRole('button', { name: /Study Room B-105/ }));

    // Wait for any pending async promises to settle
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 60));
    });

    // Outdated explanation for A-204 must NOT appear
    expect(screen.queryByTestId('ai-explanation-section')).toBeNull();

    cleanup();
  });
});

describe('F-02 Regression — Invalid Time Interval Handling', () => {
  it('accepts endTime < startTime with END_BEFORE_START and isAvailable=false', async () => {
    const input: ExplainAvailabilityInput = {
      roomLabel: 'Study Room A-204',
      startTime: 720,
      endTime: 660,
      isAvailable: false,
      reasonCode: 'END_BEFORE_START',
    };
    const validation = validateExplainInput(input);
    expect(validation.valid).toBe(true);

    const outcome = await getAvailabilityExplanation(input);
    expect(outcome.explanation.toLowerCase()).toContain('later than');
    expect(countSentences(outcome.explanation)).toBeLessThanOrEqual(2);
  });

  it('accepts endTime = startTime with END_BEFORE_START and isAvailable=false', async () => {
    const input: ExplainAvailabilityInput = {
      roomLabel: 'Study Room A-204',
      startTime: 700,
      endTime: 700,
      isAvailable: false,
      reasonCode: 'END_BEFORE_START',
    };
    const validation = validateExplainInput(input);
    expect(validation.valid).toBe(true);

    const outcome = await getAvailabilityExplanation(input);
    expect(outcome.explanation.toLowerCase()).toContain('later than');
  });

  it('rejects endTime <= startTime when isAvailable=true', () => {
    const res = validateExplainInput({
      roomLabel: 'Study Room A-204',
      startTime: 700,
      endTime: 650,
      isAvailable: true,
      reasonCode: 'AVAILABLE',
    });
    expect(res.valid).toBe(false);
    expect(res.error).toContain('End time cannot be less than or equal to start time');
  });

  it('rejects incorrect reasonCode combinations for inverted intervals', () => {
    // endTime <= startTime but reasonCode is not END_BEFORE_START
    const res1 = validateExplainInput({
      roomLabel: 'Study Room A-204',
      startTime: 700,
      endTime: 650,
      isAvailable: false,
      reasonCode: 'ROOM_BLOCKED',
    });
    expect(res1.valid).toBe(false);
    expect(res1.error).toContain('endTime <= startTime must have reasonCode END_BEFORE_START');

    // endTime > startTime but reasonCode is END_BEFORE_START
    const res2 = validateExplainInput({
      roomLabel: 'Study Room A-204',
      startTime: 600,
      endTime: 660,
      isAvailable: false,
      reasonCode: 'END_BEFORE_START',
    });
    expect(res2.valid).toBe(false);
    expect(res2.error).toContain('reasonCode END_BEFORE_START requires endTime to be less than or equal to startTime');
  });
});

describe('R-02 Regression — Structured Reason Codes and Decoupling', () => {
  it('1. returns exact reasonCode and exact reason string for every rejection path in checkAvailability', () => {
    // BLANK_INPUT
    const blank = checkAvailability({ currentTime: 540, startTime: NaN, endTime: 720, roomBlocked: false });
    expect(blank.available).toBe(false);
    expect(blank.reasonCode).toBe('BLANK_INPUT');
    expect(blank.reason).toBe('Enter a value for every time field.');

    // OUT_OF_RANGE
    const outOfRange = checkAvailability({ currentTime: 540, startTime: -10, endTime: 720, roomBlocked: false });
    expect(outOfRange.available).toBe(false);
    expect(outOfRange.reasonCode).toBe('OUT_OF_RANGE');
    expect(outOfRange.reason).toBe('Times must be between 0 and 1440 minutes.');

    // END_BEFORE_START
    const endBeforeStart = checkAvailability({ currentTime: 540, startTime: 720, endTime: 700, roomBlocked: false });
    expect(endBeforeStart.available).toBe(false);
    expect(endBeforeStart.reasonCode).toBe('END_BEFORE_START');
    expect(endBeforeStart.reason).toBe('End time must be later than start time.');

    // START_BEFORE_NOW
    const startBeforeNow = checkAvailability({ currentTime: 540, startTime: 500, endTime: 600, roomBlocked: false });
    expect(startBeforeNow.available).toBe(false);
    expect(startBeforeNow.reasonCode).toBe('START_BEFORE_NOW');
    expect(startBeforeNow.reason).toBe('Start time must be after the current time.');

    // EXCEEDS_MAX_DURATION
    const exceedsDuration = checkAvailability({ currentTime: 540, startTime: 600, endTime: 750, roomBlocked: false });
    expect(exceedsDuration.available).toBe(false);
    expect(exceedsDuration.reasonCode).toBe('EXCEEDS_MAX_DURATION');
    expect(exceedsDuration.reason).toBe('Booking cannot exceed 120 minutes. Please select a shorter time interval.');

    // ROOM_BLOCKED
    const blocked = checkAvailability({ currentTime: 540, startTime: 660, endTime: 720, roomBlocked: true });
    expect(blocked.available).toBe(false);
    expect(blocked.reasonCode).toBe('ROOM_BLOCKED');
    expect(blocked.reason).toBe('Room is blocked.');

    // OVERLAPS_EXISTING
    const overlap = checkAvailability({
      currentTime: 540,
      startTime: 600,
      endTime: 660,
      roomBlocked: false,
      existingBookings: [{ start: 600, end: 660 }],
    });
    expect(overlap.available).toBe(false);
    expect(overlap.reasonCode).toBe('OVERLAPS_EXISTING');
    expect(overlap.reason).toBe('Requested time overlaps an existing booking.');
  });

  it('2. returns AVAILABLE reasonCode for successful booking with reason=undefined', () => {
    const success = checkAvailability({
      currentTime: 540,
      startTime: 660,
      endTime: 720,
      roomBlocked: false,
      existingBookings: [],
    });
    expect(success.available).toBe(true);
    expect(success.reasonCode).toBe('AVAILABLE');
    expect(success.reason).toBeUndefined();
  });

  it('3. rephrased English messages do not break classification when a structured reasonCode is provided', () => {
    // String has zero overlap with standard template words, but reasonCode takes priority
    expect(mapReasonToCode('Facility is temporarily closed for renovation.', false, 'ROOM_BLOCKED')).toBe('ROOM_BLOCKED');
    expect(mapReasonToCode('User session exceeded the 2-hour policy limit.', false, 'EXCEEDS_MAX_DURATION')).toBe('EXCEEDS_MAX_DURATION');
    expect(mapReasonToCode('Slot is already occupied by team reservation.', false, 'OVERLAPS_EXISTING')).toBe('OVERLAPS_EXISTING');
    expect(mapReasonToCode('Please select a future time window.', false, 'START_BEFORE_NOW')).toBe('START_BEFORE_NOW');
  });

  it('4. legacy two-argument calls without reasonCode continue to work through substring fallback', () => {
    expect(mapReasonToCode(undefined, true)).toBe('AVAILABLE');
    expect(mapReasonToCode('Room is blocked.', false)).toBe('ROOM_BLOCKED');
    expect(mapReasonToCode('Booking cannot exceed 120 minutes.', false)).toBe('EXCEEDS_MAX_DURATION');
    expect(mapReasonToCode('Arbitrary completely unknown error', false)).toBe('UNKNOWN_REASON');
  });

  it('5. safely handles contradictory or invalid reasonCode inputs', () => {
    // isAvailable === true never allows a failure reasonCode to contradict it
    expect(mapReasonToCode('Some error text', true, 'ROOM_BLOCKED')).toBe('AVAILABLE');
    expect(mapReasonToCode('Some error text', true, 'EXCEEDS_MAX_DURATION')).toBe('AVAILABLE');

    // isAvailable === false never allows AVAILABLE reasonCode to contradict it
    expect(mapReasonToCode('Room is blocked.', false, 'AVAILABLE')).toBe('ROOM_BLOCKED');
    expect(mapReasonToCode(undefined, false, 'AVAILABLE')).toBe('UNKNOWN_REASON');

    // Unexpected runtime code safely falls back to substring matching or UNKNOWN_REASON
    expect(mapReasonToCode('Room is blocked.', false, 'INVALID_CODE' as ReasonCode)).toBe('ROOM_BLOCKED');
    expect(mapReasonToCode('Unknown text', false, 'INVALID_CODE' as ReasonCode)).toBe('UNKNOWN_REASON');
  });

  it('6. generates explanations using structured input and preserves fallback behavior', async () => {
    const input: ExplainAvailabilityInput = {
      roomLabel: 'Study Room C-301',
      startTime: 660,
      endTime: 720,
      isAvailable: false,
      reasonCode: 'ROOM_BLOCKED',
    };

    const outcome = await getAvailabilityExplanation(input);
    expect(outcome.source).toBe('mock-llm');
    expect(outcome.explanation).toContain('Study Room C-301');
    expect(outcome.explanation.toLowerCase()).toContain('blocked');

    // Fallback simulation remains functional
    const fallbackOutcome = await getAvailabilityExplanation(input, { simulateError: true });
    expect(fallbackOutcome.source).toBe('deterministic-fallback');
    expect(fallbackOutcome.explanation).toContain('Study Room C-301');
  });
});
