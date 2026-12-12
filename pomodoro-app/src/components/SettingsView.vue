<script setup>
import { reactive, ref } from 'vue';
import { settings, applySettings, restoreDefaults } from '../composables/useTimer.js';

// Копія налаштувань для форми: змінюється лише після натискання «Зберегти»
const form = reactive({ ...settings.value });
const text = ref('');
const isError = ref(false);

async function onSave() {
  const error = await applySettings({
    work: Number(form.work),
    shortBreak: Number(form.shortBreak),
    longBreak: Number(form.longBreak),
    cycles: Number(form.cycles),
    sound: form.sound,
  });
  isError.value = error !== null;
  text.value = error ?? 'Налаштування збережено';
}

async function onDefaults() {
  await restoreDefaults();
  Object.assign(form, settings.value);
  isError.value = false;
  text.value = 'Відновлено значення за замовчуванням';
}
</script>

<template>
  <section class="screen">
    <h1>Налаштування</h1>

    <label>Робота (хв)
      <input v-model="form.work" type="number" min="1" max="180" />
    </label>
    <label>Коротка перерва (хв)
      <input v-model="form.shortBreak" type="number" min="1" max="60" />
    </label>
    <label>Довга перерва (хв)
      <input v-model="form.longBreak" type="number" min="1" max="120" />
    </label>
    <label>Робочих сесій до довгої перерви
      <input v-model="form.cycles" type="number" min="2" max="10" />
    </label>
    <label class="check">
      <input v-model="form.sound" type="checkbox" />
      Звукові сповіщення
    </label>

    <div class="buttons">
      <button class="btn main" @click="onSave">Зберегти</button>
      <button class="btn" @click="onDefaults">За замовчуванням</button>
    </div>

    <p class="message" :class="isError ? 'error' : 'ok'">{{ text }}</p>
  </section>
</template>
