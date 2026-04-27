export const config = {
  port: 3000,
  dbUrl: "sqlite://test.db",
  ttyd: {
    portRange: { start: 7700, end: 7799 },
    maxSessions: 100,
    host: "127.0.0.1",
    flags: ["-W", "-q"],
  },
};
