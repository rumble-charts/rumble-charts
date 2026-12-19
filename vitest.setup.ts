import {vi} from 'vitest';

// Tells React that `act()` is available, which silences the
// "The current testing environment is not configured to support act(...)" warning.
(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

// Jest's `fakeTimers.enableGlobally` has no direct Vitest equivalent.
//
// This MUST run at module scope rather than in a `beforeEach`: `d3-timer` captures
// `clock = performance` once, at import time. If the timers were faked later, the
// captured reference would still be the real `performance` and `elapsed` would
// advance by wall-clock fractions of a millisecond instead of by the faked amount.
vi.useFakeTimers();
