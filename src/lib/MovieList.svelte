<script>
  import { onMount } from 'svelte';
  import { api } from './api_cinema.js';
  import { currentUser, view } from './stores.js';

  let movies = [];
  let loading = true;
  let error = '';
  let newTitle = '';
  let adding = false;

  let expandedMovieId = null; // tracks extra details on movie (votes)

  // Length editing state
  let editingLengthMovieId = null;
  let lengthInput = '';
  let savingLength = false;

  async function load() {
    loading = true;
    error = '';
    try {
      const res = await api.getWatchList($currentUser.id);
      movies = res.movies || [];
    } catch (e) {
      error = e.message;
    } finally {
      loading = false;
    }
  }

  onMount(load);

  function toggleExpand(movieId) {
    expandedMovieId = expandedMovieId === movieId ? null : movieId;
  }

  function startEditLength(movie) {
    editingLengthMovieId = movie.id;
    lengthInput = movie.length ? movie.length.toString() : '';
  }

  function cancelEditLength() {
    editingLengthMovieId = null;
    lengthInput = '';
  }

  async function saveLength(movie) {
    const parsedLength = parseInt(lengthInput, 10);
    if (isNaN(parsedLength) || parsedLength <= 0) return;

    savingLength = true;
    error = '';
    try {
      await api.updateMovieLength(movie.id, parsedLength);
      movie.length = parsedLength; // Optimistically update local array
      movies = movies;
      cancelEditLength();
    } catch (e) {
      error = e.message;
    } finally {
      savingLength = false;
    }
  }

  function votedYes(movie) {
    return movie.voted_yes.some(name => name.toLowerCase() === $currentUser.name.toLowerCase());
  }

  function votedNo(movie) {
    return movie.voted_no.some(name => name.toLowerCase() === $currentUser.name.toLowerCase());
  }

  async function toggle(movie, wants) {
    const currentName = $currentUser.name;
    const isUser = (name) => name.toLowerCase() === currentName.toLowerCase();

    const alreadyVotedYes = movie.voted_yes.some(isUser);
    const alreadyVotedNo = movie.voted_no.some(isUser);

    if ((wants && alreadyVotedYes) || (!wants && alreadyVotedNo)) {
      return;
    }

    const prevYes = [...movie.voted_yes];
    const prevNo = [...movie.voted_no];

    const cleanYes = movie.voted_yes.filter((n) => !isUser(n));
    const cleanNo = movie.voted_no.filter((n) => !isUser(n));

    if (wants) {
      movie.voted_yes = [...cleanYes, currentName];
      movie.voted_no = cleanNo;
    } else {
      movie.voted_yes = cleanYes;
      movie.voted_no = [...cleanNo, currentName];
    }

    movies = movies;

    try {
      await api.toggleWatch($currentUser.id, movie.id, wants);
    } catch (e) {
      movie.voted_yes = prevYes;
      movie.voted_no = prevNo;
      movies = movies;
      error = e.message;
    }
  }

  async function addMovie() {
    const title = newTitle.trim();
    if (!title) return;
    adding = true;
    error = '';
    try {
      await api.addMovie($currentUser.id, title);
      newTitle = '';
      await load();
    } catch (e) {
      error = e.message;
    } finally {
      adding = false;
    }
  }
</script>

<div class="movie-list-background">
  <div class="page">
    <button class="back" on:click={() => view.set('index')}>← Torna alla home</button>

  <header>
    <div>
      <span class="eyebrow">Casa · Serata film</span>
      <h1>Tutti i Film</h1>
    </div>
    <div class="user-badge">
      <span>{$currentUser.name}</span>
      <div class="user-actions">
        <button class="link" on:click={() => currentUser.logout()}>esci</button>
      </div>
    </div>
  </header>

  <form class="add-form" on:submit|preventDefault={addMovie}>
    <input type="text" placeholder="Titolo del film…" bind:value={newTitle} />
    <button class="cta add-btn" type="submit" disabled={adding || !newTitle.trim()}>
      {adding ? '…' : 'Aggiungi'}
    </button>
  </form>

  {#if error}<p class="error">{error}</p>{/if}

  {#if loading}
    <p class="hint">Caricamento…</p>
  {:else if movies.length === 0}
    <p class="hint">Nessun film in lista. Proponi il primo.</p>
  {:else}
    <ul class="movie-list">
      {#each movies as movie (movie.id)}
        <li class="movie-card" class:rewatch={movie.watched}>
          <div
            class="movie-header-clickable"
            on:click={() => toggleExpand(movie.id)}
            role="button"
            tabindex="0"
            on:keydown={(e) => e.key === 'Enter' && toggleExpand(movie.id)}
          >
            <div class="movie-top">
              <div class="title-group">
                <span class="title">{movie.title}</span>
                {#if movie.length}
                  <span class="badge-length">⏱️ {movie.length} min</span>
                {/if}
                {#if movie.watched}
                  <span class="badge-rewatch">Già visto 🔄</span>
                {/if}
              </div>
              <span class="added-by">proposto da {movie.added_by}</span>
            </div>

            <div class="votes">
              <span class="vote-count yes">👍 {movie.voted_yes.length}</span>
              <span class="vote-count no">👎 {movie.voted_no.length}</span>
              <span class="expand-indicator">
                {expandedMovieId === movie.id ? '▲ Nascondi voti' : '▼ Mostra voti'}
              </span>
            </div>
          </div>

          <!-- Edit Length Form / Trigger -->
          <div class="length-section">
            {#if editingLengthMovieId === movie.id}
              <form class="length-form" on:submit|preventDefault={() => saveLength(movie)}>
                <input
                  type="number"
                  min="1"
                  placeholder="Minuti (es. 120)"
                  bind:value={lengthInput}
                  disabled={savingLength}
                />
                <button class="cta small-btn" type="submit" disabled={savingLength || !lengthInput}>
                  {savingLength ? '...' : 'Salva'}
                </button>
                <button class="secondary-btn small-btn" type="button" on:click={cancelEditLength}>
                  Annulla
                </button>
              </form>
            {:else}
              <button class="link-btn" on:click={() => startEditLength(movie)}>
                ✏️ {movie.length ? 'Modifica durata' : 'Aggiungi durata'}
              </button>
            {/if}
          </div>

          <!-- Expanded Voter Details -->
          {#if expandedMovieId === movie.id}
            <div class="voters-detail">
              <div class="voter-group">
                <span class="voter-title no-title">👎 Hanno votato No ({movie.voted_no.length}):</span>
                {#if movie.voted_no.length > 0}
                  <p class="voter-names">{movie.voted_no.join(', ')}</p>
                {:else}
                  <p class="voter-none">Nessuno</p>
                {/if}
              </div>

              <div class="voter-group">
                <span class="voter-title yes-title">👍 Hanno votato Sì ({movie.voted_yes.length}):</span>
                {#if movie.voted_yes.length > 0}
                  <p class="voter-names">{movie.voted_yes.join(', ')}</p>
                {:else}
                  <p class="voter-none">Nessuno</p>
                {/if}
              </div>
            </div>
          {/if}

          <!-- Action Buttons -->
          <div class="actions">
            <button
              class="vote-btn yes-btn"
              class:active={votedYes(movie)}
              on:click|stopPropagation={() => toggle(movie, true)}
            >
              Sì
            </button>
            <button
              class="vote-btn no-btn"
              class:active={votedNo(movie)}
              on:click|stopPropagation={() => toggle(movie, false)}
            >
              No
            </button>
          </div>
        </li>
      {/each}
    </ul>

    <button class="cta start-btn" on:click={() => view.set('present')}>
      Avvia la serata film
    </button>
  {/if}
  </div>
</div>

<style>
  .movie-list-background {
    min-height: 100vh;
    background:
      linear-gradient(rgba(18, 20, 28, 0.58), rgba(18, 20, 28, 0.72)),
      url('/blacklodge.webp') center / cover no-repeat;
  }

  header {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-bottom: 1.5rem;
    gap: 1rem;
  }

  .eyebrow {
    color: var(--gold);
    font-size: 0.8rem;
    font-weight: 600;
  }

  h1 {
    font-size: 2rem;
    margin-top: 0.15rem;
  }

  .user-badge {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 0.2rem;
    color: var(--text-dim);
    font-size: 0.9rem;
  }

  .user-actions {
    display: flex;
    gap: 0.75rem;
  }

  .add-form {
    display: flex;
    gap: 0.6rem;
    margin-bottom: 1.5rem;
  }

  .add-form input {
    flex: 1;
  }

  .add-btn {
    width: auto;
    padding: 0.7rem 1.1rem;
  }

  .movie-list {
    list-style: none;
    margin: 0 0 1.75rem;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .movie-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-left: 3px solid var(--gold-dim);
    border-radius: var(--radius);
    padding: 1rem 1.1rem;
  }

  .movie-card.rewatch {
    border-left-color: var(--text-dim);
  }

  .movie-header-clickable {
    cursor: pointer;
    user-select: none;
  }

  .movie-top {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 0.75rem;
    margin-bottom: 0.5rem;
  }

  .title-group {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    flex-wrap: wrap;
  }

  .title {
    font-family: var(--font-display);
    font-size: 1.15rem;
    font-weight: 600;
  }

  .badge-length {
    font-size: 0.75rem;
    background: var(--surface-raised);
    border: 1px solid var(--border);
    color: var(--text);
    padding: 0.15rem 0.4rem;
    border-radius: 4px;
    font-weight: 500;
  }

  .badge-rewatch {
    font-size: 0.7rem;
    background: var(--surface-raised);
    border: 1px solid var(--border);
    color: var(--gold);
    padding: 0.15rem 0.4rem;
    border-radius: 4px;
    font-weight: 500;
  }

  .added-by {
    color: var(--text-dim);
    font-size: 0.82rem;
    white-space: nowrap;
  }

  .votes {
    display: flex;
    align-items: center;
    gap: 1rem;
    font-size: 0.85rem;
    color: var(--text-dim);
    margin-bottom: 0.75rem;
  }

  .expand-indicator {
    margin-left: auto;
    font-size: 0.75rem;
    color: var(--gold);
  }

  /* Length Editing CSS */
  .length-section {
    margin-bottom: 0.75rem;
  }

  .link-btn {
    background: none;
    border: none;
    color: var(--gold);
    font-size: 0.8rem;
    cursor: pointer;
    padding: 0;
  }

  .length-form {
    display: flex;
    gap: 0.4rem;
    align-items: center;
  }

  .length-form input {
    width: 110px;
    padding: 0.35rem 0.5rem;
    font-size: 0.85rem;
  }

  .small-btn {
    padding: 0.35rem 0.7rem;
    font-size: 0.8rem;
    width: auto;
  }

  .secondary-btn {
    background: var(--surface-raised);
    border: 1px solid var(--border);
    color: var(--text-dim);
    border-radius: var(--radius);
    cursor: pointer;
  }

  /* Voter Breakdown Panel */
  .voters-detail {
    background: var(--surface-raised);
    border: 1px solid var(--border);
    border-radius: 6px;
    padding: 0.75rem;
    margin-bottom: 0.75rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    font-size: 0.85rem;
  }

  .voter-group {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
  }

  .voter-title {
    font-weight: 600;
  }

  .voter-title.no-title {
    color: var(--red, #c1443c);
  }

  .voter-title.yes-title {
    color: var(--green, #4f9d6e);
  }

  .voter-names {
    margin: 0;
    color: var(--text);
  }

  .voter-none {
    margin: 0;
    color: var(--text-dim);
    font-style: italic;
  }

  .actions {
    display: flex;
    gap: 0.6rem;
  }

  .vote-btn {
    flex: 1;
    background: var(--surface-raised);
    border: 1px solid var(--border);
    color: var(--text-dim);
    border-radius: 7px;
    padding: 0.55rem 0.5rem;
    font-size: 0.85rem;
    font-weight: 500;
    transition: all 0.15s ease;
  }

  .yes-btn.active {
    background: rgba(79, 157, 110, 0.18);
    border-color: var(--green);
    color: var(--green);
  }

  .no-btn.active {
    background: rgba(193, 68, 60, 0.15);
    border-color: var(--red);
    color: var(--red);
  }

  .start-btn {
    font-size: 1.05rem;
    padding: 1rem;
  }

  @media (max-width: 480px) {
    header {
      align-items: flex-start;
    }

    .movie-top {
      flex-direction: column;
      align-items: flex-start;
    }

    .added-by {
      white-space: normal;
    }

    .votes {
      flex-wrap: wrap;
      gap: 0.6rem;
    }

    .expand-indicator {
      flex-basis: 100%;
      margin-left: 0;
    }

    .length-form {
      flex-wrap: wrap;
    }

    .length-form input {
      width: 100%;
    }
  }
</style>