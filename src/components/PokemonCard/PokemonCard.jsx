/**
 * Presentational component only (no fetching here).
 * Receives everything via props from Home.
 */
export default function PokemonCard({ name, image, moves, weight, abilities }) {
  return (
    <article className="pokemon-card" aria-label={`${name} card`}>
      <h2>{name}</h2>
      <img src={image} alt={`sprite of ${name}`} width="100" height="100" />
      <p>
        <strong>Moves:</strong> {moves}
      </p>
      <p>
        <strong>Weight:</strong> {weight}
      </p>
      <div>
        <strong>Abilities:</strong>
        <ul style={{ paddingLeft: "1rem", margin: ".25rem 0 0" }}>
          {abilities.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      </div>
    </article>
  );
}
