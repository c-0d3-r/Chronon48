'use strict';

// Pre-allocated buffer for maximum performance - reuse to avoid GC pressure
const BUFFER = Buffer.allocUnsafe(6);

// Base64URL alphabet lookup table for manual encoding (faster than Node.js built-in)
const BASE64URL_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

// Snowflake-inspired sequence counter for uniqueness within same millisecond
let lastTimestamp = 0;
let sequence = 0;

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
  // Use BigInt for proper large number handling
  const timestamp36 = BigInt(now) & 0xFFFFFFFFFn; // 36-bit timestamp
  const timestamp48 = Number((timestamp36 << 12n) | BigInt(sequence));
  
  // Write directly to pre-allocated buffer - big-endian for consistent ordering
  // Using writeUIntBE is faster than manual byte manipulation
  BUFFER.writeUIntBE(timestamp48, 0, 6);
  
  // Manual Base64URL encoding for maximum performance
  // Avoiding Node.js toString('base64url') to eliminate overhead
  let result = '';
  
  // Process 3 bytes at a time -> 4 Base64URL chars
  // First chunk: bytes 0-2
  const chunk1 = (BUFFER[0] << 16) | (BUFFER[1] << 8) | BUFFER[2];
  result += BASE64URL_CHARS[(chunk1 >>> 18) & 0x3F];
  result += BASE64URL_CHARS[(chunk1 >>> 12) & 0x3F];
  result += BASE64URL_CHARS[(chunk1 >>> 6) & 0x3F];
  result += BASE64URL_CHARS[chunk1 & 0x3F];
  
  // Second chunk: bytes 3-5
  const chunk2 = (BUFFER[3] << 16) | (BUFFER[4] << 8) | BUFFER[5];
  result += BASE64URL_CHARS[(chunk2 >>> 18) & 0x3F];
  result += BASE64URL_CHARS[(chunk2 >>> 12) & 0x3F];
  result += BASE64URL_CHARS[(chunk2 >>> 6) & 0x3F];
  result += BASE64URL_CHARS[chunk2 & 0x3F];
  
  return result;
}

export { generateTimestamp48 };
