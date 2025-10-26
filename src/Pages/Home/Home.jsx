import { useEffect, useRef, useState } from "react";
import { getPokemonList, getPokemonDetails } from "../../api/pokemon";
import Pagination from "../../components/Pagination/Pagination";
import PokemonCard from "../../components/PokemonCard/PokemonCard";

const PAGE_SIZE = 20;

export default function Home() {
  // Pagination
  const [offset, setOffset] = useState(0);
  const [total, setTotal] = useState(null);

  // Data
  const [names, setNames] = useState([]); // [{ name, url }]
  const [details, setDetails] = useState([]); // array of full pokemon objects

  // Status
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [error, setError] = useState(null);

  // Safety & perf
  const cacheRef = useRef(new Map()); // name -> details
  const genRef = useRef(0); // generation token to avoid stale state

  // --- Fetch list (names) whenever offset changes ---
  useEffect(() => {
    const controller = new AbortController();

    async function loadList() {
      setIsLoadingList(true);
      setError(null);
      try {
        const res = await getPokemonList(offset, PAGE_SIZE, controller.signal);
        setTotal(res.data.count);
        setNames(res.data.results);
      } catch (err) {
        // Axios aborts may come as name/code below depending on version
        if (err?.name === "CanceledError" || err?.code === "ERR_CANCELED") {
          // request aborted — ignore
        } else {
          setError(err?.message || "Kon lijst niet laden.");
        }
      } finally {
        setIsLoadingList(false);
      }
    }

    void loadList();
    return () => controller.abort(); // cleanup on unmount or next offset
  }, [offset]);

  // --- Fetch details for current 20 names ---
  useEffect(() => {
    if (names.length === 0) {
      setDetails([]);
      return;
    }

    const controller = new AbortController();
    const myGen = ++genRef.current; // bump generation (ignore stale finishes)

    async function loadDetails() {
      setIsLoadingDetails(true);
      try {
        const promises = names.map(async ({ name }) => {
          if (cacheRef.current.has(name)) return cacheRef.current.get(name);
          const res = await getPokemonDetails(name, controller.signal);
          cacheRef.current.set(name, res.data);
          return res.data;
        });

        const all = await Promise.all(promises);
        if (myGen === genRef.current) {
          setDetails(all);
        }
      } catch (err) {
        if (err?.name === "CanceledError" || err?.code === "ERR_CANCELED") {
          // aborted; ignore
        } else {
          // keep UI usable; log for dev
          console.error("Detail fetch error:", err);
        }
      } finally {
        setIsLoadingDetails(false);
      }
    }

    void loadDetails();
    return () => controller.abort();
  }, [names]);

  // Derived UI state
  const loading = isLoadingList || isLoadingDetails;
  const atStart = offset === 0;
  const atEnd = total != null && offset + PAGE_SIZE >= total;

  // Pagination handlers
  function handlePrev() {
    setOffset((o) => Math.max(0, o - PAGE_SIZE));
  }
  function handleNext() {
    setOffset((o) => o + PAGE_SIZE);
  }

  const currentPage = Math.floor(offset / PAGE_SIZE) + 1;
  const totalPages = total ? Math.ceil(total / PAGE_SIZE) : null;
  const pageLabel = totalPages
    ? `Pagina ${currentPage} / ${totalPages}`
    : `Pagina ${currentPage}`;

  return (
    <main className="page">
      <header>
        <h1>Pokédex</h1>
      </header>

      <Pagination
        onPrev={handlePrev}
        onNext={handleNext}
        disablePrev={loading || atStart}
        disableNext={loading || atEnd}
        pageLabel={pageLabel}
      />

      <section className="status" aria-live="polite" aria-atomic="true">
        {isLoadingList && <p>Loading list…</p>}
        {!isLoadingList && isLoadingDetails && <p>Loading details…</p>}
        {error && <p className="error">{error}</p>}
      </section>

      <section className="cards-grid" aria-label="Pokémon results">
        {!error &&
          details.map((p) => (
            <PokemonCard
              key={p.id}
              name={p.name}
              image={p.sprites?.front_default}
              moves={p.moves?.length ?? 0}
              weight={p.weight}
              abilities={p.abilities?.map((a) => a.ability.name) ?? []}
            />
          ))}
      </section>

      <span className="sr-only">{loading ? "Loading…" : "Loaded."}</span>
    </main>
  );
}
