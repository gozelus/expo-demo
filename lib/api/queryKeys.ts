export const queryKeys = {
  news: {
    all: ['news'] as const,
    topStories: (limit: number) => ['news', 'top', limit] as const,
  },
} as const;
