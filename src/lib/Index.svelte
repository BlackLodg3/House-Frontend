<script>
  import { currentUser, view } from './stores.js';

  const destinations = [
    {
      view: 'movies',
      image: '/movies.webp',
      title: 'Lista dei film',
      description: 'Sfoglia i film proposti e vota quelli che vorresti vedere.',
      label: 'Apri la lista dei film',
    },
    {
      view: 'tts',
      image: '/diane.webp',   // add an image to /public, or reuse one for now
      title: 'TTS',
      description: 'Scrivi un messaggio e fallo leggere dal server.',
      label: 'Apri la pagina TTS',
    },
    {
      path: '/torrent/',
      image: '/james.webp',
      title: 'Qbittorrent',
      description: 'Vai alla webgui di qbittorrent',
      label: 'Apri la webgui torrent',
    },
    {
      path: '/monitor/',
      image: '/albert.webp',
      title: 'Monitor',
      description: 'Vai alla pagina monitor del server',
      label: 'Apri il monitor del server',
    },
    {
      path: '/jellyfin/',
      image: '/laura.webp',
      title: 'Jellyfin',
      description: 'Vai alla pagina di jellyfin',
      label: 'Apri jellyfin',
    },
    {
      path: '/grafana/',
      image: '/bob.webp',
      title: 'Grafana',
      description: 'Vai alla pagina di Grafana',
      label: 'Apri grafana',
    },
  ];

  function openDestination(destination) {
    if (destination.path) {
      window.location.assign(destination.path);
      return;
    }

    view.set(destination.view);
  }
</script>

<div class="index-background">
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
      {#each destinations as destination (destination.view || destination.path)}
        <button
          class="destination-card"
          aria-label={destination.label}
          on:click={() => openDestination(destination)}
        >
          <img class="destination-image" src={destination.image} alt="" aria-hidden="true" />
          <span class="card-content">
            <span class="card-title">{destination.title}</span>
            <span class="card-description">{destination.description}</span>
          </span>
          <span class="card-arrow" aria-hidden="true">→</span>
        </button>
      {/each}
    </div>
  </div>
</div>

<style>
  .index-background {
    min-height: 100vh;
    background:
      linear-gradient(rgba(18, 20, 28, 0.58), rgba(18, 20, 28, 0.72)),
      url('/blacklodge.webp') center / cover no-repeat;
  }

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
    min-height: 168px;
    display: flex;
    align-items: center;
    gap: 1.25rem;
    padding: 1.25rem;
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

  .destination-image {
    width: 120px;
    height: 120px;
    flex: 0 0 120px;
    border-radius: 8px;
    object-fit: cover;
  }

  .card-content {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 0.4rem;
  }

  .card-title {
    font-family: var(--font-display);
    font-size: 1.3rem;
    font-weight: 600;
  }

  .card-description {
    color: var(--text-dim);
    font-size: 0.95rem;
    line-height: 1.45;
  }

  .card-arrow {
    color: var(--gold);
    font-size: 1.3rem;
  }

  @media (max-width: 420px) {
    .destination-image {
      width: 88px;
      height: 88px;
      flex-basis: 88px;
    }

    .destination-card {
      min-height: 136px;
      gap: 0.9rem;
      padding: 1rem;
    }
  }
</style>
