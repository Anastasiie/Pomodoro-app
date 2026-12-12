// Збереження налаштувань між запусками - плагін Capacitor Preferences.
import { Preferences } from '@capacitor/preferences';
import { DEFAULT_SETTINGS } from './timer.js';

const KEY = 'pomodoro-settings';

export async function loadSettings() {
  const { value } = await Preferences.get({ key: KEY });
  if (!value) return { ...DEFAULT_SETTINGS };
  try {
    // Додаємо значення за замовчуванням, якщо якогось поля бракує
    return { ...DEFAULT_SETTINGS, ...JSON.parse(value) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export async function saveSettings(settings) {
  await Preferences.set({ key: KEY, value: JSON.stringify(settings) });
}
