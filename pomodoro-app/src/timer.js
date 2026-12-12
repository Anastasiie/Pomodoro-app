// Чиста логіка Pomodoro: без доступу до DOM і плагінів, тому легко тестується.

export const DEFAULT_SETTINGS = {
  work: 25, // хвилин роботи
  shortBreak: 5, // хвилин короткої перерви
  longBreak: 15, // хвилин довгої перерви
  cycles: 4, // скільки робочих сесій до довгої перерви
  sound: true, // чи вмикати звук
};

export const PHASE_NAMES = {
  work: 'Робота',
  short: 'Коротка перерва',
  long: 'Довга перерва',
};

// Тривалість фази в секундах
export function phaseSeconds(phase, settings) {
  if (phase === 'work') return settings.work * 60;
  if (phase === 'short') return settings.shortBreak * 60;
  return settings.longBreak * 60;
}

// Яка фаза йде після поточної.
// workDone - кількість УЖЕ завершених робочих сесій.
export function nextPhase(phase, workDone, settings) {
  if (phase !== 'work') return 'work';
  return workDone % settings.cycles === 0 ? 'long' : 'short';
}

// 1500 -> "25:00"
export function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

// Перевірка налаштувань. Повертає текст помилки або null, якщо все добре.
export function validateSettings(s) {
  const fields = [
    ['work', 'Робота', 1, 180],
    ['shortBreak', 'Коротка перерва', 1, 60],
    ['longBreak', 'Довга перерва', 1, 120],
    ['cycles', 'Кількість сесій', 2, 10],
  ];
  for (const [key, name, min, max] of fields) {
    const v = s[key];
    if (!Number.isInteger(v) || v < min || v > max) {
      return `${name}: введіть ціле число від ${min} до ${max}`;
    }
  }
  return null;
}
