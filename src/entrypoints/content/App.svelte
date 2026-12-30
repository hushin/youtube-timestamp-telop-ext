<script lang="ts">
  import { telopState } from './state.svelte';
  import { saveConfig } from '../../lib/config';

  interface Props {
    onFetch: () => void;
    onToggle: (enabled: boolean) => void;
    onSeek: (time: number) => void;
  }

  let { onFetch, onToggle, onSeek }: Props = $props();

  let settingsVisible = $state(false);
  let apiKeyInput = $state(telopState.config.apiKey);
  let showApiKey = $state(false);

  let listEl = $state<HTMLDivElement | null>(null);
  let userScrolledUntil = 0;
  let programmaticScrollUntil = 0;

  function handleUserScroll() {
    if (Date.now() < programmaticScrollUntil) return;
    userScrolledUntil = Date.now() + 5000;
  }

  // 現在再生中のコメントを特定
  let closestIndex = $derived.by(() => {
    let best = -1;
    let bestDiff = Infinity;
    for (let i = 0; i < telopState.comments.length; i++) {
      const comment = telopState.comments[i];
      if (!comment) continue;
      const diff = telopState.currentTime - comment.time;
      if (diff >= 0 && diff < bestDiff && diff < 5) {
        bestDiff = diff;
        best = i;
      }
    }
    return best;
  });

  $effect(() => {
    if (telopState.config.collapsed) {
      settingsVisible = false;
    }
  });

  $effect(() => {
    if (telopState.config.collapsed || !listEl || closestIndex < 0) return;
    if (Date.now() < userScrolledUntil) return;
    const item = listEl.children[closestIndex] as HTMLElement | undefined;
    if (!item) return;
    programmaticScrollUntil = Date.now() + 600;
    const itemRect = item.getBoundingClientRect();
    const containerRect = listEl.getBoundingClientRect();
    const targetTop =
      listEl.scrollTop +
      itemRect.top -
      containerRect.top -
      listEl.clientHeight / 2 +
      item.offsetHeight / 2;
    listEl.scrollTo({ top: targetTop, behavior: 'smooth' });
  });

  function toggleCollapsed() {
    telopState.config.collapsed = !telopState.config.collapsed;
    saveConfig(telopState.config);
  }

  function toggleDanmaku() {
    telopState.config.enabled = !telopState.config.enabled;
    saveConfig(telopState.config);
    onToggle(telopState.config.enabled);
  }

  function toggleSettings() {
    settingsVisible = !settingsVisible;
  }

  function saveApiKey() {
    telopState.config.apiKey = apiKeyInput.trim();
    saveConfig(telopState.config);
  }

  function handleFontSize(e: Event) {
    telopState.config.fontSize = parseInt((e.target as HTMLInputElement).value);
    saveConfig(telopState.config);
  }

  function handleOpacity(e: Event) {
    telopState.config.opacity = parseInt((e.target as HTMLInputElement).value) / 100;
    saveConfig(telopState.config);
  }

  function handleSpeed(e: Event) {
    telopState.config.speed = parseInt((e.target as HTMLInputElement).value);
    saveConfig(telopState.config);
  }

  function handleAutoFetch(e: Event) {
    telopState.config.autoFetch = (e.target as HTMLInputElement).checked;
    saveConfig(telopState.config);
  }
</script>

<div id="telop-panel" class={{ collapsed: telopState.config.collapsed }}>
  <div class="telop-panel-header">
    <div class="dp-left">
      <button
        type="button"
        class="dp-collapse-toggle"
        aria-expanded={!telopState.config.collapsed}
        aria-controls="telop-comment-list"
        title={telopState.config.collapsed ? 'コメント一覧を展開' : 'コメント一覧を折りたたむ'}
        onclick={toggleCollapsed}
      >
        <svg class="dp-chevron" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
          <path
            d="M4.22 6.22a.75.75 0 0 1 1.06 0L8 8.94l2.72-2.72a.75.75 0 1 1 1.06 1.06l-3.25 3.25a.75.75 0 0 1-1.06 0L4.22 7.28a.75.75 0 0 1 0-1.06Z"
            fill="currentColor"
          />
        </svg>
        <span class="dp-title">タイムスタンプコメント</span>
      </button>
      <span class={['dp-badge', { 'has-comments': telopState.comments.length > 0 }]}>
        {telopState.comments.length}件
      </span>
    </div>
    <div class="dp-right">
      <button class="dp-btn primary" disabled={telopState.isLoading} onclick={onFetch}>
        コメント取得
      </button>
      <button class={['dp-btn', { active: telopState.config.enabled }]} onclick={toggleDanmaku}>
        コメント {telopState.config.enabled ? 'ON' : 'OFF'}
      </button>
      <button class="dp-btn" onclick={toggleSettings}>設定</button>
    </div>
  </div>

  <div class={['telop-settings-row', { visible: settingsVisible }]}>
    <label class="api-key-group">
      API Key
      <input
        type={showApiKey ? 'text' : 'password'}
        placeholder="YouTube Data API v3 キーを入力"
        bind:value={apiKeyInput}
        spellcheck="false"
        autocomplete="off"
      />
      <button class="dp-btn" onclick={() => (showApiKey = !showApiKey)}>
        {showApiKey ? '隠す' : '表示'}
      </button>
      <button class="dp-btn" onclick={saveApiKey}>保存</button>
    </label>
    <label>
      文字サイズ
      <input
        type="range"
        min="16"
        max="48"
        value={telopState.config.fontSize}
        oninput={handleFontSize}
      />
      <span class="setting-val">{telopState.config.fontSize}</span>
    </label>
    <label>
      透明度
      <input
        type="range"
        min="20"
        max="100"
        value={Math.round(telopState.config.opacity * 100)}
        oninput={handleOpacity}
      />
      <span class="setting-val">{Math.round(telopState.config.opacity * 100)}%</span>
    </label>
    <label>
      速度
      <input type="range" min="3" max="15" value={telopState.config.speed} oninput={handleSpeed} />
      <span class="setting-val">{telopState.config.speed}s</span>
    </label>
    <label class="checkbox-label">
      <input type="checkbox" checked={telopState.config.autoFetch} onchange={handleAutoFetch} />
      ページ読込時に自動取得
    </label>
  </div>

  <div class={['telop-status-bar', { visible: telopState.statusVisible }]}>
    {#if telopState.statusType === 'loading'}
      <span class="spinner"></span> {telopState.statusMessage}
    {:else if telopState.statusType === 'error'}
      <span class="status-error">{telopState.statusMessage}</span>
    {:else}
      {telopState.statusMessage}
    {/if}
  </div>

  <div
    id="telop-comment-list"
    class="telop-comment-list"
    hidden={telopState.config.collapsed}
    bind:this={listEl}
    onscroll={handleUserScroll}
  >
    {#if telopState.comments.length === 0}
      <div class="empty-state">
        <div class="empty-state-icon">💬</div>
        「コメント取得」ボタンを押すと<br />タイムスタンプ付きコメントを読み込みます
      </div>
    {:else}
      {#each telopState.comments as comment, i}
        <div
          class={['telop-list-item', { 'now-playing': i === closestIndex }]}
          onclick={() => onSeek(comment.time)}
          role="button"
          tabindex="0"
          onkeydown={(e) => {
            if (e.key === 'Enter') onSeek(comment.time);
          }}
        >
          <span class="dl-time">{comment.timeStr}</span>
          <div class="dl-text">{comment.fullText}</div>
        </div>
      {/each}
    {/if}
  </div>
</div>
