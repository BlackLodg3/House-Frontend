<script>
  import { view } from './stores.js';
  import { uploadApi } from './api_upload.js';

  let torrentFile = null;
  let fileInput;
  let movieName = '';
  let year = '';
  let uploading = false;
  let error = '';
  let success = '';

  function selectFile(event) {
    torrentFile = event.currentTarget.files?.[0] || null;
    error = '';
    success = '';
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
      <input type="text" bind:value={movieName} required />
    </label>

    <label>
      Anno del film
      <input type="number" min="1" step="1" bind:value={year} required />
    </label>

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

  .success {
    color: var(--green);
    margin: 0;
  }
</style>
