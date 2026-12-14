<script>
  import { currentUser, view } from './lib/stores.js';
  import Login from './lib/Login.svelte';
  import MovieList from './lib/MovieList.svelte';
  import PresentSelector from './lib/PresentSelector.svelte';
  import Wheel from './lib/Wheel.svelte';
  import Winner from './lib/Winner.svelte';
  import StrictnessInfo from './lib/StrictnessInfo.svelte';
  import Upload from './lib/Upload.svelte';
  import Index from './lib/Index.svelte';
  import TTS from './lib/TTS.svelte';
</script>

<main>
  {#if !$currentUser}
    <Login />
  {:else if $view === 'index'}
    <Index />
  {:else if $view === 'movies'}
    <MovieList />
  {:else if $view === 'upload'}
    <Upload />
  {:else if $view === 'present'}
    <PresentSelector />
  {:else if $view === 'strictness-info'}
    <StrictnessInfo />
  {:else if $view === 'wheel'}
    <Wheel />
  {:else if $view === 'winner'}
    <Winner />
  {:else if $view === 'tts'}
    <TTS />
  {/if}
</main>

<style>
  main {
    min-height: 100vh;
  }
</style>