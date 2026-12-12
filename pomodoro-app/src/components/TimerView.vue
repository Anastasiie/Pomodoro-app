<script setup>
import { computed } from 'vue';
import {
  phaseTitle,
  timeText,
  progress,
  sessionText,
  message,
  isRunning,
  toggle,
  reset,
  skip,
} from '../composables/useTimer.js';

// Довжина кола прогрес-кільця (2 * PI * r, де r = 90)
const RING_LENGTH = 2 * Math.PI * 90;
const ringStyle = computed(() => ({
  strokeDasharray: RING_LENGTH,
  strokeDashoffset: RING_LENGTH * (1 - progress.value),
}));
</script>

<template>
  <section class="screen">
    <h1>{{ phaseTitle }}</h1>

    <div class="ring-wrap">
      <svg viewBox="0 0 200 200" class="ring">
        <circle class="ring-bg" cx="100" cy="100" r="90" />
        <circle class="ring-fg" cx="100" cy="100" r="90" :style="ringStyle" />
      </svg>
      <div class="time">{{ timeText }}</div>
    </div>

    <p class="muted">{{ sessionText }}</p>

    <div class="buttons">
      <button class="btn main" @click="toggle">{{ isRunning ? 'Пауза' : 'Старт' }}</button>
      <button class="btn" @click="reset">Скинути</button>
      <button class="btn" @click="skip">Пропустити</button>
    </div>

    <p class="message">{{ message }}</p>
  </section>
</template>
