import { useQuery } from '@tanstack/react-query';

import { apiFetch } from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';

type PokemonListResponse = {
  results: { name: string; url: string }[];
};

export type Pokemon = {
  id: string;
  name: string;
  image: string;
};

const idFromUrl = (url: string) => {
  const segments = url.split('/').filter(Boolean);
  return segments[segments.length - 1] ?? '0';
};

export function usePokemonList(limit = 151) {
  return useQuery({
    queryKey: queryKeys.pokemon.list(limit),
    queryFn: async () => {
      const data = await apiFetch<PokemonListResponse>(
        `https://pokeapi.co/api/v2/pokemon?limit=${limit}`,
      );
      return data.results.map<Pokemon>((p) => {
        const id = idFromUrl(p.url);
        return {
          id,
          name: p.name,
          image: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
        };
      });
    },
  });
}
