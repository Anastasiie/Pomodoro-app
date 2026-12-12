// Сповіщення: звук (Web Audio), вібрація (Haptics), системне сповіщення (LocalNotifications).
import { Capacitor } from '@capacitor/core';
import { Haptics } from '@capacitor/haptics';
import { LocalNotifications } from '@capacitor/local-notifications';

const NOTIFICATION_ID = 1;
let audioCtx = null;

// AudioContext можна створити лише після дії користувача (натиснення кнопки)
export function unlockAudio() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
}

// Короткий сигнал заданої частоти; count - скільки разів прозвучить
export function beep(frequency, count = 1) {
  if (!audioCtx) return;
  for (let i = 0; i < count; i++) {
    const start = audioCtx.currentTime + i * 0.3;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.3, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.2);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(start);
    osc.stop(start + 0.2);
  }
}

export async function vibrate() {
  try {
    await Haptics.vibrate({ duration: 500 });
  } catch {
    // на пристроях без вібромотора просто нічого не робимо
  }
}

// Запит дозволу на сповіщення. Повертає true, якщо дозвіл є.
export async function ensureNotificationPermission() {
  if (!Capacitor.isNativePlatform()) return false;
  let status = await LocalNotifications.checkPermissions();
  if (status.display === 'prompt' || status.display === 'prompt-with-rationale') {
    status = await LocalNotifications.requestPermissions();
  }
  return status.display === 'granted';
}

// Запланувати сповіщення на момент закінчення інтервалу.
// Воно спрацює, навіть якщо застосунок згорнуто.
export async function scheduleEndNotification(endDate, title, body) {
  if (!Capacitor.isNativePlatform()) return;
  await LocalNotifications.schedule({
    notifications: [
      {
        id: NOTIFICATION_ID,
        title,
        body,
        schedule: { at: endDate, allowWhileIdle: true },
      },
    ],
  });
}

export async function cancelEndNotification() {
  if (!Capacitor.isNativePlatform()) return;
  await LocalNotifications.cancel({ notifications: [{ id: NOTIFICATION_ID }] });
}
