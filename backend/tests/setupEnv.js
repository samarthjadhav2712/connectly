// Runs before any test file imports app code, so config validation passes
// and nothing touches the real database, Redis or Stream.
process.env.NODE_ENV = "test";
process.env.MONGO_URL = "mongodb://placeholder"; // replaced by the in-memory server in each test file
process.env.JWT_SECRET = "test-secret";
process.env.STREAM_KEY = "test-key";
process.env.STREAM_SECRET = "test-secret";
process.env.REDIS_URL = ""; // use the in-memory cache
