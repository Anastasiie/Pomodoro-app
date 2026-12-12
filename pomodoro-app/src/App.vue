<script setup>
import { ref, watchEffect, onMounted } from 'vue';
import TimerView from './components/TimerView.vue';
import SettingsView from './components/SettingsView.vue';
import { init, phase, timeText, phaseTitle } from './composables/useTimer.js';

// Який екран зараз показано: 'timer' або 'settings'
const screen = ref('timer');

onMounted(init);

// Колір фону залежить від фази, заголовок вкладки показує час
watchEffect(() => {
  document.body.dataset.phase = phase.value;
  document.title = `${timeText.value} - ${phaseTitle.value}`;
});
</script>

<template>
  <main id="app">
    <TimerView v-if="screen === 'timer'" />
    <SettingsView v-else />
  </main>

  <nav class="tabs">
    <button class="tab" :class="{ active: screen === 'timer' }" @click="screen = 'timer'">
      Таймер
    </button>
    <button
      class="tab"
      :class="{ active: screen === 'settings' }"
      @click="screen = 'settings'"
    >
      Налаштування
    </button>
  </nav>
</template>
