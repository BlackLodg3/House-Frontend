<script>
  import { currentUser, view } from './stores.js';

  const destinations = [
    {
      view: 'movies',
      title: 'Lista dei film',
      description: 'Sfoglia i film proposti e vota quelli che vorresti vedere.',
      label: 'Apri la lista dei film',
    },
    {
      view: 'upload',
      title: 'Carica un torrent',
      description: 'Aggiungi un film alla libreria caricando il suo file .torrent.',
      label: 'Apri il caricamento torrent',
    },
  ];
</script>

<div class="page">
  <header>
    <div>
      <span class="eyebrow">Casa · Serata film</span>
      <h1>Ciao, {$currentUser.name}</h1>
      <p class="subtitle">Cosa vuoi fare?</p>
    </div>
    <button class="link" on:click={() => currentUser.logout()}>esci</button>
  </header>

  <div class="destinations">
    {#each destinations as destination (destination.view)}
      <button
        class="destination-card"
        aria-label={destination.label}
        on:click={() => view.set(destination.view)}
      >
        <span class="image-placeholder" aria-hidden="true"></span>
        <span class="card-content">
          <span class="card-title">{destination.title}</span>
          <span class="card-description">{destination.description}</span>
        </span>
        <span class="card-arrow" aria-hidden="true">→</span>
      </button>
    {/each}
  </div>
</div>

<style>
  header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 1.5rem;
  }

  .eyebrow {
    color: var(--gold);
    font-size: 0.8rem;
    font-weight: 600;
  }

  h1 {
    font-size: 1.85rem;
    margin: 0.2rem 0 0.5rem;
  }

  .subtitle {
    color: var(--text-dim);
    font-size: 0.9rem;
    margin: 0;
  }

  .destinations {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .destination-card {
    width: 100%;
    min-height: 132px;
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1rem;
    text-align: left;
    color: var(--text);
    background: var(--surface);
    border: 1px solid var(--border);
    border-left: 4px solid var(--gold-dim);
    border-radius: 12px;
    transition: border-color 0.2s ease, transform 0.15s ease;
  }

  .destination-card:hover {
    border-color: var(--gold);
    transform: translateY(-2px);
  }

  .destination-card:focus-visible {
    outline: 2px solid var(--gold);
    outline-offset: 3px;
  }

  .image-placeholder {
    width: 96px;
    height: 96px;
    flex: 0 0 96px;
    border-radius: 8px;
    background: var(--surface-raised);
    border: 1px solid var(--border);
  }

  .card-content {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 0.4rem;
  }

  .card-title {
    font-family: var(--font-display);
    font-size: 1.15rem;
    font-weight: 600;
  }

  .card-description {
    color: var(--text-dim);
    font-size: 0.88rem;
    line-height: 1.45;
  }

  .card-arrow {
    color: var(--gold);
    font-size: 1.3rem;
  }

  @media (max-width: 420px) {
    .image-placeholder {
      width: 72px;
      height: 72px;
      flex-basis: 72px;
    }

    .destination-card {
      gap: 0.75rem;
      padding: 0.75rem;
    }
  }
</style>
