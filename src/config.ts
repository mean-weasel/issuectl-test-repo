export const config = {
  port: 3000,
  dbUrl: "sqlite://test.db",
  drafts: {
    maxDrafts: 100,
    autoPromoteAfterDays: 7,
    statuses: ["draft", "review", "published"] as const,
  },
};
