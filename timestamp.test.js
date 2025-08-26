import { test, describe } from 'node:test';
import assert from 'node:assert';
import { generateTimestamp48 } from './timestamp.js';

describe('generateTimestamp48', () => {
  test('generates exactly 8 characters', () => {
    const timestamp = generateTimestamp48();
    assert.strictEqual(timestamp.length, 8);
  });

  test('generates valid Base64URL characters only', () => {
    const timestamp = generateTimestamp48();
    // Base64URL uses A-Z, a-z, 0-9, -, _
    assert.match(timestamp, /^[A-Za-z0-9\-_]{8}$/);
  });

  test('generates increasing timestamps over time', async () => {
    const timestamp1 = generateTimestamp48();
    
    // Wait 2ms to ensure timestamp difference
    // await new Promise(resolve => setTimeout(resolve, 2));
    
    const timestamp2 = generateTimestamp48();
    assert.notStrictEqual(timestamp1, timestamp2);
    
    // Decode and compare actual values
    const buf1 = Buffer.from(timestamp1.replace(/-/g, '+').replace(/_/g, '/') + '==', 'base64');
    const buf2 = Buffer.from(timestamp2.replace(/-/g, '+').replace(/_/g, '/') + '==', 'base64');
    
    const time1 = buf1.readUIntBE(0, 6);
    const time2 = buf2.readUIntBE(0, 6);
    
    assert(time2 > time1, 'Second timestamp should be greater than first');
  });

  test('handles edge cases correctly', () => {
    // Test multiple rapid generations
    const timestamps = [];
    for (let i = 0; i < 1000; i++) {
      timestamps.push(generateTimestamp48());
    }
    
    // All should be valid length
    timestamps.forEach(ts => {
      assert.strictEqual(ts.length, 8);
      assert.match(ts, /^[A-Za-z0-9\-_]{8}$/);
    });
    
    // With sequence counter, should have much better uniqueness
    const unique = new Set(timestamps);
    assert(unique.size > 900, `Should generate mostly unique timestamps, got ${unique.size}/1000`);
  });

  test('timestamp fits in 48 bits', () => {
    const timestamp = generateTimestamp48();
    
    // Decode back to verify it fits in 48 bits
    const base64 = timestamp.replace(/-/g, '+').replace(/_/g, '/') + '==';
    const buffer = Buffer.from(base64, 'base64');
    const value = buffer.readUIntBE(0, 6);
    
    // 48-bit max value is 2^48 - 1
    const maxValue = Math.pow(2, 48) - 1;
    assert(value <= maxValue, 'Timestamp should fit in 48 bits');
  });

  test('performance benchmark - generates 100k timestamps quickly', () => {
    const start = process.hrtime.bigint();
    
    for (let i = 0; i < 100000; i++) {
      generateTimestamp48();
    }
    
    const end = process.hrtime.bigint();
    const durationMs = Number(end - start) / 1000000;
    
    console.log(`Generated 100k timestamps in ${durationMs.toFixed(2)}ms`);
    console.log(`Rate: ${(100000 / durationMs * 1000).toFixed(0)} ops/sec`);
    
    // Should complete in reasonable time (less than 1 second)
    assert(durationMs < 1000, 'Should generate 100k timestamps in under 1 second');
  });

  test('correctly encodes known timestamp values', () => {
    // Mock Date.now() for predictable testing
    const originalDateNow = Date.now;
    
    try {
      // Note: We don't need to reset sequence for this test since we use a fixed timestamp
      
      // Test with a known timestamp: 1704067200000 (2024-01-01 00:00:00 UTC)
      Date.now = () => 1704067200000;
      
      const timestamp = generateTimestamp48();
      
      // Verify the encoded value contains timestamp + sequence
      const base64 = timestamp.replace(/-/g, '+').replace(/_/g, '/') + '==';
      const buffer = Buffer.from(base64, 'base64');
      const decoded = buffer.readUIntBE(0, 6);
      
      // Extract timestamp part (upper 36 bits)
      const extractedTimestamp = Number(BigInt(decoded) >> 12n);
      const expectedTimestamp = Number(BigInt(1704067200000) & 0xFFFFFFFFFn); // 36-bit mask
      
      assert.strictEqual(extractedTimestamp, expectedTimestamp);
    } finally {
      Date.now = originalDateNow;
    }
  });

  test('generates unique IDs within same millisecond (Snowflake behavior)', () => {
    // Mock Date.now() to simulate same millisecond
    const originalDateNow = Date.now;
    
    try {
      Date.now = () => 1704067200000; // Fixed timestamp
      
      // Generate multiple IDs in "same" millisecond
      const timestamps = [];
      for (let i = 0; i < 100; i++) {
        timestamps.push(generateTimestamp48());
      }
      
      // All should be unique due to sequence counter
      const unique = new Set(timestamps);
      assert.strictEqual(unique.size, 100, 'All timestamps should be unique within same millisecond');
      
      // Verify sequences are consecutive (regardless of starting point)
      const sequences = [];
      for (const timestamp of timestamps) {
        const base64 = timestamp.replace(/-/g, '+').replace(/_/g, '/') + '==';
        const buffer = Buffer.from(base64, 'base64');
        const decoded = buffer.readUIntBE(0, 6);
        const sequence = Number(BigInt(decoded) & 0xFFFn); // Extract sequence (lower 12 bits)
        sequences.push(sequence);
      }
      
      // Verify sequences increment consecutively
      for (let i = 1; i < sequences.length; i++) {
        const expectedSeq = (sequences[0] + i) & 0xFFF; // Handle wrap-around
        assert.strictEqual(sequences[i], expectedSeq, 
          `Sequence should increment consecutively: expected ${expectedSeq}, got ${sequences[i]} at position ${i}`);
      }
    } finally {
      Date.now = originalDateNow;
    }
  });
});
