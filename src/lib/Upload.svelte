<script>
  import { view } from './stores.js';
  import { uploadApi } from './api_upload.js';
  import { searchRemoteMoviePreview } from './api_jellyfin.js';

  let torrentFile = null;
  let fileInput;
  let movieName = '';
  let year = '';
  let uploading = false;
  let error = '';
  let success = '';

  // Preview state (metadata Jellyfin would assign upon import)
  let loadingPreview = false;
  let previewError = '';
  let preview = null;

  function selectFile(event) {
    torrentFile = event.currentTarget.files?.[0] || null;
    error = '';
    success = '';
  }

  function resetPreview() {
    preview = null;
    previewError = '';
  }

  async function handlePreview() {
    previewError = '';
    preview = null;

    if (!movieName.trim()) {
      previewError = 'Inserisci il nome del film per l’anteprima.';
      return;
    }

    const releaseYear = Number(year);
    if (!Number.isInteger(releaseYear) || releaseYear < 1) {
      previewError = 'Inserisci un anno valido per l’anteprima.';
      return;
    }

    loadingPreview = true;
    try {
      const result = await searchRemoteMoviePreview(movieName, releaseYear);
      if (!result) {
        previewError =
          'Nessun metadato trovato tramite Jellyfin per questo titolo e anno.';
        return;
      }
      preview = result;
    } catch (e) {
      previewError = e?.message || 'Errore durante il recupero dei metadati.';
    } finally {
      loadingPreview = false;
    }
  }

  async function submitUpload() {
    error = '';
    success = '';

    if (!movieName.trim()) {
      error = 'Inserisci il nome del film.';
      return;
    }

    if (!torrentFile || !torrentFile.name.toLowerCase().endsWith('.torrent')) {
      error = 'Seleziona un file .torrent valido.';
      return;
    }

    const releaseYear = Number(year);
    if (!Number.isInteger(releaseYear) || releaseYear < 1) {
      error = 'Inserisci un anno valido.';
      return;
    }

    uploading = true;
    try {
      await uploadApi.uploadTorrent(torrentFile, movieName.trim(), releaseYear);
      success = 'Film caricato correttamente.';
      torrentFile = null;
      movieName = '';
      year = '';
      preview = null;
      previewError = '';
      fileInput.value = '';
    } catch (e) {
      error = e.message;
    } finally {
      uploading = false;
    }
  }
</script>

<div class="page">
  <button class="back" on:click={() => view.set('index')}>← Torna alla home</button>

  <span class="eyebrow">Aggiungi alla libreria</span>
  <h1>Carica un film</h1>
  <p class="subtitle">Invia il file torrent insieme al titolo e all'anno di uscita.</p>

  <form class="upload-form" on:submit|preventDefault={submitUpload}>
    <label>
      File .torrent
      <input
        bind:this={fileInput}
        type="file"
        accept=".torrent,application/x-bittorrent"
        on:change={selectFile}
        required
      />
    </label>

    <label>
      Nome del film
      <input
        type="text"
        bind:value={movieName}
        on:input={resetPreview}
        required
      />
    </label>

    <label>
      Anno del film
      <input
        type="number"
        min="1"
        step="1"
        bind:value={year}
        on:input={resetPreview}
        required
      />
    </label>

    <div class="preview-actions">
      <button
        type="button"
        class="preview-btn"
        on:click={handlePreview}
        disabled={loadingPreview || uploading}
      >
        {loadingPreview ? 'Ricerca metadati…' : 'Anteprima metadati'}
      </button>
    </div>

    {#if previewError}<p class="error">{previewError}</p>{/if}

    {#if preview}
      <div class="preview-card">
        {#if preview.imageUrl}
          <img
            src={preview.imageUrl}
            alt={preview.title}
            class="poster"
            on:error={() => {
              preview.imageUrl = '';
            }}
          />
        {/if}
        <div class="preview-meta">
          <span class="preview-badge">
            Non ancora su Jellyfin · Metadati previsti all'aggiunta
          </span>
          <strong>{preview.title}</strong>
          {#if preview.year}
            <span class="preview-year">{preview.year}</span>
          {/if}
          {#if preview.overview}
            <p class="preview-overview">{preview.overview}</p>
          {/if}
        </div>
      </div>
    {/if}

    {#if error}<p class="error">{error}</p>{/if}
    {#if success}<p class="success">{success}</p>{/if}

    <button class="cta" type="submit" disabled={uploading}>
      {uploading ? 'Caricamento…' : 'Carica film'}
    </button>
  </form>
</div>

<style>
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
    margin: 0 0 1.5rem;
  }

  .upload-form {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 1.25rem;
  }

  label {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    color: var(--text-dim);
    font-size: 0.9rem;
  }

  input {
    width: 100%;
    background: var(--surface-raised);
    border: 1px solid var(--border);
    color: var(--text);
    border-radius: 8px;
    padding: 0.7rem 0.85rem;
    font: inherit;
  }

  input:focus {
    outline: 2px solid var(--gold-dim);
    outline-offset: 1px;
  }

  .preview-actions {
    display: flex;
    justify-content: flex-start;
  }

  .preview-btn {
    background: var(--surface-raised);
    border: 1px solid var(--border);
    color: var(--text);
    border-radius: 8px;
    padding: 0.55rem 0.95rem;
    font: inherit;
    font-size: 0.9rem;
    cursor: pointer;
  }

  .preview-btn:hover:not(:disabled) {
    border-color: var(--gold-dim);
  }

  .preview-card {
    display: flex;
    gap: 1rem;
    align-items: flex-start;
    background: var(--surface-raised);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 0.85rem;
  }

  .poster {
    width: 84px;
    height: 126px;
    object-fit: cover;
    border-radius: 6px;
    flex-shrink: 0;
  }

  .preview-meta {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .preview-badge {
    color: var(--gold);
    font-size: 0.75rem;
    font-weight: 600;
  }

  .preview-year {
    color: var(--text-dim);
    font-size: 0.85rem;
  }

  .preview-overview {
    color: var(--text-dim);
    font-size: 0.82rem;
    line-height: 1.4;
    margin: 0.25rem 0 0;
  }

  .success {
    color: var(--green);
    margin: 0;
  }
</style>