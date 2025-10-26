import axios from "axios";

/**
 * Use .env (Vite) — remember to restart dev server after editing .env
 * .env:
 *   VITE_POKE_API=https://pokeapi.co/api/v2
 */
const BASE = import.meta.env.VITE_POKE_API;

export function getPokemonList(offset = 0, limit = 20, signal) {
  return axios.get(`${BASE}/pokemon?offset=${offset}&limit=${limit}`, {
    signal,
  });
}

export function getPokemonDetails(nameOrId, signal) {
  return axios.get(`${BASE}/pokemon/${nameOrId}`, { signal });
}
