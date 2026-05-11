export const queryKeys = {
  news: {
    all: ['news'] as const,
    topIds: () => ['news', 'top-ids'] as const,
    pages: () => ['news', 'pages'] as const,
  },
} as const;
