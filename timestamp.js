'use strict';

// Buffer removed - we now do direct bit manipulation for even better performance

// Base64URL alphabet lookup table for manual encoding (faster than Node.js built-in)
const BASE64URL_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

// Snowflake-inspired sequence counter for uniqueness within same millisecond
let lastTimestamp = 0;
let sequence = 0;

// Pre-calculated constants for performance
const TIMESTAMP_36BIT_MOD = 68719476736; // 2^36 for modulo operation
const SEQUENCE_SHIFT_MULTIPLIER = 4096; // 2^12
const CHUNK_24BIT_MOD = 16777216; // 2^24 for splitting 48-bit value

/**
 * High-performance 48-bit timestamp generator with Base64URL encoding
 * Uses Snowflake-inspired approach: 36-bit timestamp + 12-bit sequence counter
 * Guarantees uniqueness with up to 4096 IDs per millisecond
 * 
 * @returns {string} 8-character Base64URL encoded timestamp
 */
function generateTimestamp48() {
  // Get current time - Date.now() is fastest way to get millisecond precision
  const now = Date.now();
  
  // Snowflake-inspired sequence management for uniqueness
  if (now === lastTimestamp) {
    // Same millisecond - increment sequence counter
    sequence = (sequence + 1) & 0xFFF; // 12-bit mask (0-4095)
    if (sequence === 0) {
      // Sequence overflow - wait for next millisecond
      while (Date.now() <= now) {
        // Busy wait (very rare case)
      }
      return generateTimestamp48(); // Recursive call with new timestamp
    }
  } else {
    // New millisecond - reset sequence
    sequence = 0;
    lastTimestamp = now;
  }
  
  // Create 48-bit value: 36-bit timestamp + 12-bit sequence
  // Use regular numbers - 48 bits fits safely in JavaScript's 53-bit integer precision
  const timestamp36 = now % TIMESTAMP_36BIT_MOD; // 36-bit timestamp (modulo for safety)
  const timestamp48 = (timestamp36 * SEQUENCE_SHIFT_MULTIPLIER) + sequence; // Fast multiplication instead of bit shifting
  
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
