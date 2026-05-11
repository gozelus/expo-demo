export const queryKeys = {
  pokemon: {
    all: ['pokemon'] as const,
    list: (limit: number) => ['pokemon', 'list', limit] as const,
    detail: (id: string) => ['pokemon', 'detail', id] as const,
  },
} as const;
