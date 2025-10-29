import { useEffect, useState } from "react";
import { getPokemonList, getPokemonDetails } from "../../api/pokemon";
import Pagination from "../../components/Pagination/Pagination";
import PokemonCard from "../../components/PokemonCard/PokemonCard";

const PAGE_SIZE = 20;

export default function Home() {
  // Pagination
  const [offset, setOffset] = useState(0);
  const [total, setTotal] = useState(null);

  // Data
  const [names, setNames] = useState([]);
  const [details, setDetails] = useState([]);

  // Status
  const [LoadingList, setLoadingList] = useState(false);
  const [LoadingDetails, setLoadingDetails] = useState(false);
  const [error, setError] = useState(null);

  // Fetch list whe offset changes
  useEffect(() => {
    const controller = new AbortController();

    const loadList = async () => {
      setLoadingList(true);
      setError(null);

      try {
        const res = await getPokemonList(offset, PAGE_SIZE, controller.signal);

        console.log(res);
        setNames(res.data.results);
        setTotal(res.data.count);
      } catch (err) {
        if (err.name === "CanceledError" || err.code === "ERR_CANCELED") {
          console.log("the request was canceled");
          return;
        }

        console.error(err.message);
        setError("er is iets fout gegaan met lijst laden");
      } finally {
        setLoadingList(false);
      }
    };

    loadList();

    return () => controller.abort();
  }, [offset]);

  // Fetch details of names when names changes
  useEffect(() => {
    // 1) If there are no names (initial load or page reset),
    //    clear details and exit early to avoid unnecessary work
    if (names.length === 0) {
      setDetails([]);
    }

    const controller = new AbortController();

    const loadDetails = async () => {
      setLoadingDetails(true);

      try {
        // Create array of Promises — one detail request per Pokémon name
        const promises = names.map(({ name }) =>
          getPokemonDetails(name, controller.signal)
        );

        // Wait until ALL detail requests are resolved (parallel, not sequential)
        const responses = await Promise.all(promises);

        // Extract the `.data` from each Axios response
        const allDetails = responses.map((resp) => resp.data);

        setDetails(allDetails);
      } catch (err) {
        if (err.name === "CanceledError" || err.code === "ERR_CANCELED") {
          console.log("the request was canceled");
          return;
        }

        console.error(err.message);
        setError("er is iets fout gegaan met details laden.");
      } finally {
        setLoadingDetails(false);
      }
    };
    loadDetails();

    // Clean up
    return () => controller.abort();
  }, [names]);

  // Derived UI state
  const loading = LoadingList || LoadingDetails;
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

      <section className="status">
        {LoadingList && <p>Loading list…</p>}
        {!LoadingList && LoadingDetails && <p>Loading details…</p>}
        {error && <p className="error">{error}</p>}
      </section>

      <section className="cards-grid">
        {details.map((p) => (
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
    </main>
  );
}

