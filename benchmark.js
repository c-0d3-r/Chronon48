import { generateTimestamp48 } from './timestamp.js';

// Benchmark configuration
const ITERATIONS = [1000, 10000, 100000, 1000000];
const WARMUP_ITERATIONS = 10000;

console.log('🚀 Chronon48 Performance Benchmark\n');

// Warmup
console.log('⏳ Warming up...');
for (let i = 0; i < WARMUP_ITERATIONS; i++) {
  generateTimestamp48();
}

console.log('📊 Benchmark Results:\n');

for (const iterations of ITERATIONS) {
  // Force garbage collection if available
  if (global.gc) {
    global.gc();
  }
  
  const start = process.hrtime.bigint();
  
  for (let i = 0; i < iterations; i++) {
    generateTimestamp48();
  }
  
  const end = process.hrtime.bigint();
  const durationNs = Number(end - start);
  const durationMs = durationNs / 1000000;
  const opsPerSec = iterations / (durationMs / 1000);
  const nsPerOp = durationNs / iterations;
  
  console.log(`${iterations.toLocaleString().padStart(9)} ops: ${durationMs.toFixed(2).padStart(8)}ms | ${opsPerSec.toFixed(0).padStart(12)} ops/sec | ${nsPerOp.toFixed(0).padStart(4)}ns/op`);
}

console.log('\n🔬 Memory Usage Analysis:');

// Memory analysis
const memBefore = process.memoryUsage();

// Generate many timestamps to check for memory leaks
const results = [];
for (let i = 0; i < 100000; i++) {
  results.push(generateTimestamp48());
}

const memAfter = process.memoryUsage();

console.log(`RSS:        ${((memAfter.rss - memBefore.rss) / 1024 / 1024).toFixed(2)}MB increase`);
console.log(`Heap Used:  ${((memAfter.heapUsed - memBefore.heapUsed) / 1024 / 1024).toFixed(2)}MB increase`);
console.log(`Heap Total: ${((memAfter.heapTotal - memBefore.heapTotal) / 1024 / 1024).toFixed(2)}MB increase`);

// Verify uniqueness in large sample
const unique = new Set(results);
console.log(`\n📈 Uniqueness: ${unique.size}/${results.length} (${(unique.size/results.length*100).toFixed(2)}%)`);

console.log('\n✅ Benchmark complete');
