import styles from "./Pagination.module.css";

/**
 * Dumb component: renders buttons only.
 * All logic (offset, disabled states) is computed in Home and passed as props.
 */
export default function Pagination({
  onPrev,
  onNext,
  disablePrev,
  disableNext,
  pageLabel,
}) {
  return (
    <nav aria-label="Pagination" className={styles.nav}>
      <button
        onClick={onPrev}
        disabled={disablePrev}
        aria-label="Vorige pagina"
      >
        ◀ Vorige
      </button>
      <span className={styles.pageInfo} aria-live="polite">
        {pageLabel}
      </span>
      <button
        onClick={onNext}
        disabled={disableNext}
        aria-label="Volgende pagina"
      >
        Volgende ▶
      </button>
    </nav>
  );
}
