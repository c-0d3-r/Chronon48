/**
 * High-performance 48-bit timestamp generator with Base64URL encoding
 * 
 * Generates a UUIDv7-style 48-bit timestamp and encodes it as an 8-character
 * Base64URL string. Optimized for maximum performance with minimal allocations.
 * 
 * @returns 8-character Base64URL encoded timestamp containing 48-bit timestamp
 */
export function generateTimestamp48(): string;
