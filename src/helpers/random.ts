/**
 * Returns a cryptographically-random number between `lower` and `upper` (inclusive).
 *
 * Mirrors lodash's `random`: called with a single argument the range is `[0, lower]`.
 */
export function random(lower = 0, upper?: number, floating = false): number {
    if (upper === undefined) {
        [lower, upper] = [0, lower];
    }
    const value = lower + cryptoRand() * (upper - lower);
    return floating ? value : Math.round(value);
}

/**
 * Web Crypto is available as `globalThis.crypto` in every browser and in Node 18+,
 * so no environment branching (and no `require('crypto')`) is needed.
 */
function cryptoRand(): number {
    const array = new Uint8Array(4);
    globalThis.crypto.getRandomValues(array);
    const dataView = new DataView(array.buffer);

    const uint = dataView.getUint32(0);
    // 0xFFFFFFFF = uint32.MaxValue (+1 because Math.random is inclusive of 0, but not 1)
    return uint / (0xffffffff + 1);
}
