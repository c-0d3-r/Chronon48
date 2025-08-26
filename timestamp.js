'use strict';

// Buffer removed - we now do direct bit manipulation for even better performance

// Base64URL alphabet lookup table for manual encoding (faster than Node.js built-in)
const BASE64URL_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

// Snowflake-inspired sequence counter for uniqueness within same millisecond
let lastTimestamp = 0;
let sequence = 0;

// Pre-calculated constants for performance (42-bit timestamp + 6-bit sequence)
const TIMESTAMP_42BIT_MOD = 4398046511104; // 2^42 for modulo operation (139.4 years)
const SEQUENCE_SHIFT_MULTIPLIER = 64; // 2^6 (64 IDs per millisecond)
const CHUNK_24BIT_MOD = 16777216; // 2^24 for splitting 48-bit value

/**
 * High-performance 48-bit timestamp generator with Base64URL encoding
 * Uses Snowflake-inspired approach: 42-bit timestamp + 6-bit sequence counter
 * Time range: 139.4 years (until ~2109 AD), 64 unique IDs per millisecond
 * 
 * @returns {string} 8-character Base64URL encoded timestamp
 */
function generateTimestamp48() {
  // Get current time - Date.now() is fastest way to get millisecond precision
  const now = Date.now();
  
  // Advanced sequence management inspired by ULID/UUIDv7 for maximum uniqueness
  if (now === lastTimestamp) {
    // Same millisecond - increment sequence counter
    sequence = (sequence + 1) & 0x3F; // 6-bit mask (0-63)
    if (sequence === 0) {
      // Sequence overflow - use random fallback for collision avoidance
      // This approach inspired by ULID maintains uniqueness without predictable patterns
      sequence = Math.floor(Math.random() * 64); // Random 0-63
      // Ensure monotonic timestamp (never go backwards)
      lastTimestamp = Math.max(now, lastTimestamp + 1);
    }
  } else if (now > lastTimestamp) {
    // Normal case: new millisecond, reset sequence
    sequence = 0;
    lastTimestamp = now;
  } else {
    // Clock skew detected: current time is behind last timestamp
    // Use random sequence and maintain monotonic guarantee
    sequence = Math.floor(Math.random() * 64);
    lastTimestamp = lastTimestamp + 1; // Increment to maintain monotonic order
  }
  
  // Create 48-bit value: 42-bit timestamp + 6-bit sequence
  // Use lastTimestamp (which may be artificially incremented) for uniqueness
  const timestamp48 = (lastTimestamp * SEQUENCE_SHIFT_MULTIPLIER) + sequence; // Fast multiplication by 64
  
  // Ultra-fast Base64URL encoding - direct bit manipulation without buffer
  // Process the 48-bit number directly in two 24-bit chunks
  
  // Extract high 24 bits (upper portion of timestamp48)
  const high24 = Math.floor(timestamp48 / CHUNK_24BIT_MOD); // Divide by 2^24
  // Extract low 24 bits (lower portion of timestamp48)  
  const low24 = timestamp48 % CHUNK_24BIT_MOD; // Modulo 2^24
  
  // Encode high 24 bits -> 4 Base64URL chars
  let result = '';
  result += BASE64URL_CHARS[(high24 >>> 18) & 0x3F];
  result += BASE64URL_CHARS[(high24 >>> 12) & 0x3F];
  result += BASE64URL_CHARS[(high24 >>> 6) & 0x3F];
  result += BASE64URL_CHARS[high24 & 0x3F];
  
  // Encode low 24 bits -> 4 Base64URL chars
  result += BASE64URL_CHARS[(low24 >>> 18) & 0x3F];
  result += BASE64URL_CHARS[(low24 >>> 12) & 0x3F];
  result += BASE64URL_CHARS[(low24 >>> 6) & 0x3F];
  result += BASE64URL_CHARS[low24 & 0x3F];
  
  return result;
}

export { generateTimestamp48 };
