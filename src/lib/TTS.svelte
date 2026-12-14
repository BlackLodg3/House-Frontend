<script>
  import { view } from './stores.js';
  import { speak, stop } from './api_tts.js';

  const voices = [
    { id: 'it_IT-paola-medium', label: 'Italiano (Paola)' },
    { id: 'en_US-lessac-medium', label: 'English (Lessac)' },
  ];
  // the server accepts 3000 chars but only 4096 bytes of body, so stay under
  const MAX = 2000;

  let text = '';
  let voice = voices[0].id;
  let busy = false;
  let error = '';
  let status = '';

  $: canSpeak = !busy && text.trim().length > 0;

  async function run(action, okMessage) {
    busy = true;
    error = '';
    status = '';
    try {
      await action();
      status = okMessage;
    } catch (e) {
      error = e.message;
    } finally {
      busy = false;
    }
  }

  const onSpeak = () => canSpeak && run(() => speak(text.trim(), voice), 'In riproduzione…');
  const onStop = () => run(stop, 'Fermato');

  function onKeydown(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') onSpeak();
  }
</script>

<div class="index-background">
  <div class="page">
    <button class="link" on:click={() => view.set('movies')}>← indietro</button>

    <header>
      <span class="eyebrow">Diane</span>
      <h1>Parla</h1>
      <p class="subtitle">Il testo viene letto ad alta voce dal server.</p>
    </header>

    <form on:submit|preventDefault={onSpeak}>
      <label>
        Voce
        <select bind:value={voice}>
          {#each voices as v (v.id)}
            <option value={v.id}>{v.label}</option>
          {/each}
        </select>
      </label>

      <label>
        Testo
        <textarea
          rows="6"
          maxlength={MAX}
          placeholder="Scrivi qualcosa da dire…"
          bind:value={text}
          on:keydown={onKeydown}
        ></textarea>
        <span class="counter">{text.length} / {MAX}</span>
      </label>

      {#if error}<p class="error">{error}</p>{/if}
      {#if status}<p class="status">{status}</p>{/if}

      <div class="actions">
        <button type="submit" class="primary" disabled={!canSpeak}>Parla</button>
        <button type="button" class="stop" disabled={busy} on:click={onStop}>Stop</button>
      </div>
    </form>
  </div>
</div>

<style>
  .index-background {
    min-height: 100vh;
    background:
      linear-gradient(rgba(18, 20, 28, 0.58), rgba(18, 20, 28, 0.72)),
      url('/blacklodge.webp') center / cover no-repeat;
  }

  header { margin: 1rem 0 1.5rem; }
  .eyebrow { color: var(--gold); font-size: 0.8rem; font-weight: 600; }
  h1 { font-size: 1.85rem; margin: 0.2rem 0 0.5rem; }
  .subtitle { color: var(--text-dim); font-size: 0.9rem; margin: 0; }

  form {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    padding: 1.25rem;
    background: var(--surface);
    border: 1px solid var(--border);
    border-left: 4px solid var(--gold-dim);
    border-radius: 12px;
  }

  label { display: flex; flex-direction: column; gap: 0.4rem; font-weight: 600; color: var(--text); }
  select, textarea {
    font: inherit;
    padding: 0.6rem;
    color: var(--text);
    background: rgba(0, 0, 0, 0.25);
    border: 1px solid var(--border);
    border-radius: 8px;
  }
  textarea { resize: vertical; }
  select:focus-visible, textarea:focus-visible { outline: 2px solid var(--gold); }

  .counter { align-self: flex-end; font-size: 0.8rem; font-weight: 400; color: var(--text-dim); }
  .actions { display: flex; gap: 0.75rem; }
  .actions button { flex: 1; padding: 0.75rem; font: inherit; cursor: pointer; border-radius: 8px; }
  .primary { background: var(--gold); color: #1a1a1a; border: none; font-weight: 600; }
  .stop { background: transparent; color: var(--text); border: 1px solid var(--border); }
  button:disabled { opacity: 0.5; cursor: not-allowed; }

  .error { color: #e74c3c; margin: 0; }
  .status { color: var(--gold); margin: 0; }
</style>