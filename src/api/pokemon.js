import axios from "axios";

const BASE_URL = import.meta.env.VITE_POKE_API;

export function getPokemonList(offset = 0, limit = 20, signal) {
  return axios.get(
    `${BASE_URL}/pokemon?offset=${offset}&limit=${limit}`,
    { signal }
  );
}

export function getPokemonDetails(nameOrId, signal) {
  return axios.get(`${BASE_URL}/pokemon/${nameOrId}`, {signal})
}

