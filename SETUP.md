# Development Environment Setup

## System Information

**Operating System:** Windows 11 (Build 26100)  
**Shell:** Git Bash (MINGW64)  
**Hardware:** Intel-based system (x86_64)

## Software Versions

**Node.js:** v24.1.0  
**npm:** 11.3.0  
**MINGW64:** 3.5.4-cbe555e0

## Environment Variables

No special environment variables required.

## Node.js Flags

For maximum performance during benchmarking, you can use:
```bash
# Enable garbage collection exposure for memory testing
node --expose-gc benchmark.js

# Optimize for performance
node --max-old-space-size=4096 benchmark.js
```

## Hardware Specifications

**CPU:** AMD Ryzen 5 2600 Six-Core Processor
- **Base Clock:** 3.4 GHz
- **Cores:** 6 physical cores  
- **Threads:** 12 logical processors
- **Architecture:** x86_64

**Memory:** 32 GB RAM (34,282 MB total physical memory)

**Performance Context:** All benchmarks conducted on this hardware configuration. Results may vary on different systems.

## Installation

```bash
# Clone and setup
git clone <repository>
cd chronon48
npm install

# Run tests
npm test

# Run benchmarks
npm run benchmark
```

## Performance Characteristics

Expected performance on test hardware (AMD Ryzen 5 2600):
- **Throughput:** 4.1M+ operations/second
- **Latency:** ~244ns per operation  
- **Memory:** Zero allocations per call (direct bit manipulation)

## Development Notes

This implementation is optimized for:
- Zero-allocation operation (direct bit manipulation, no buffer)
- Manual Base64URL encoding (faster than built-in)
- Pure JavaScript number arithmetic (faster than BigInt)
- Pre-calculated constants for maximum speed
