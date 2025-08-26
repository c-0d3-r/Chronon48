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

## Hardware Requirements

- **Minimum:** Any modern CPU with x86_64 architecture
- **Recommended:** Multi-core processor for concurrent testing
- **Memory:** 4GB+ RAM (minimal memory footprint)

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

Expected performance on modern hardware:
- **Throughput:** 3.7M+ operations/second
- **Latency:** ~270ns per operation
- **Memory:** Zero allocations per call (pre-allocated buffer)

## Development Notes

This implementation is optimized for:
- Zero-allocation operation (pre-allocated buffer reuse)
- Manual Base64URL encoding (faster than built-in)
- Bitwise operations for maximum speed
- Big-endian byte ordering for consistency
