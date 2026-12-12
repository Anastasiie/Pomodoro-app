// Спільний стан і керування таймером (Vue Composition API).
// Усі компоненти імпортують звідси одні й ті самі реактивні змінні.
import { ref, computed } from 'vue';
import {
  DEFAULT_SETTINGS,
  PHASE_NAMES,
  phaseSeconds,
  nextPhase,
  formatTime,
  validateSettings,
} from '../timer.js';
import { loadSettings, saveSettings } from '../storage.js';
import {
  unlockAudio,
  beep,
  vibrate,
  ensureNotificationPermission,
  scheduleEndNotification,
  cancelEndNotification,
} from '../notify.js';

// ---------- Реактивний стан ----------
export const settings = ref({ ...DEFAULT_SETTINGS });
export const phase = ref('work'); // work | short | long
export const workDone = ref(0); // скільки робочих сесій завершено
export const remaining = ref(0); // скільки секунд лишилось
export const message = ref(''); // повідомлення під кнопками
const endAt = ref(null); // момент закінчення (мс), якщо таймер іде
let timerId = null; // id setInterval

// ---------- Обчислювані значення (автоматично оновлюються) ----------
export const isRunning = computed(() => endAt.value !== null);
export const phaseTitle = computed(() => PHASE_NAMES[phase.value]);
export const timeText = computed(() => formatTime(remaining.value));
export const progress = computed(
  () => 1 - remaining.value / phaseSeconds(phase.value, settings.value),
);
export const sessionText = computed(() => {
  const current = (workDone.value % settings.value.cycles) + 1;
  return `Сесія ${current} з ${settings.value.cycles}`;
});

// ---------- Керування таймером ----------
function stopTicking() {
  clearInterval(timerId);
  endAt.value = null;
  cancelEndNotification();
}

function secondsLeft() {
  return Math.max(0, Math.ceil((endAt.value - Date.now()) / 1000));
}

export async function start() {
  unlockAudio();
  message.value = '';
  if (settings.value.sound) beep(660, 1); // сигнал початку інтервалу

  endAt.value = Date.now() + remaining.value * 1000;
  timerId = setInterval(tick, 250);

  // Системне сповіщення на момент закінчення (працює і в згорнутому застосунку)
  const allowed = await ensureNotificationPermission();
  if (allowed) {
    await scheduleEndNotification(
      new Date(endAt.value),
      'Pomodoro',
      `Інтервал "${phaseTitle.value}" завершено`,
    );
  } else {
    message.value = 'Сповіщення вимкнені: сигнал лунатиме лише в застосунку.';
  }
}

export function pause() {
  clearInterval(timerId);
  remaining.value = secondsLeft();
  endAt.value = null;
  cancelEndNotification();
}

export function toggle() {
  if (isRunning.value) pause();
  else start();
}

// Викликається 4 рази на секунду; час рахуємо за годинником, а не за кількістю тіків
export function tick() {
  if (!isRunning.value) return;
  remaining.value = secondsLeft();
  if (remaining.value === 0) finishPhase();
}

function goToNextPhase() {
  if (phase.value === 'work') workDone.value += 1;
  phase.value = nextPhase(phase.value, workDone.value, settings.value);
  remaining.value = phaseSeconds(phase.value, settings.value);
}

function finishPhase() {
  stopTicking();
  if (settings.value.sound) beep(880, 3); // сигнал кінця інтервалу
  vibrate();
  goToNextPhase();
  message.value = 'Інтервал завершено. Натисніть «Старт» для наступного.';
}

// Скинути поточний інтервал до повної тривалості
export function reset() {
  stopTicking();
  remaining.value = phaseSeconds(phase.value, settings.value);
  message.value = '';
}

// Перейти до наступного інтервалу, не чекаючи кінця поточного
export function skip() {
  stopTicking();
  goToNextPhase();
  message.value = '';
}

// Повне скидання (після зміни налаштувань)
function resetAll() {
  stopTicking();
  phase.value = 'work';
  workDone.value = 0;
  remaining.value = phaseSeconds('work', settings.value);
  message.value = '';
}

// ---------- Налаштування ----------
// Повертає текст помилки або null, якщо збережено успішно
export async function applySettings(newSettings) {
  const error = validateSettings(newSettings);
  if (error) return error;
  settings.value = { ...newSettings };
  await saveSettings(settings.value);
  resetAll();
  return null;
}

export async function restoreDefaults() {
  await applySettings({ ...DEFAULT_SETTINGS });
}

// ---------- Запуск ----------
export async function init() {
  settings.value = await loadSettings();
  remaining.value = phaseSeconds('work', settings.value);

  // Коли користувач повертається в застосунок - одразу оновити таймер
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) tick();
  });
}
