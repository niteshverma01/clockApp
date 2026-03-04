import { Audio } from 'expo-av';

const TOUCH_SOUND_ASSET = require('../../../assets/sounds/touch.wav');
const ALARM_SOUND_ASSET = require('../../../assets/sounds/alarm.wav');

let isAudioConfigured = false;
let touchSound: Audio.Sound | null = null;
let alarmSound: Audio.Sound | null = null;
let lastTouchTs = 0;

const ensureAudioMode = async () => {
  if (isAudioConfigured) return;
  await Audio.setAudioModeAsync({
    allowsRecordingIOS: false,
    staysActiveInBackground: false,
    playsInSilentModeIOS: true,
    shouldDuckAndroid: true,
    playThroughEarpieceAndroid: false,
  });
  isAudioConfigured = true;
};

export const initializeAudio = async () => {
  try {
    await ensureAudioMode();
  } catch {
    // keep app usable if audio mode setup fails
  }
};

export const playTouchSound = async () => {
  const now = Date.now();
  if (now - lastTouchTs < 80) return;
  lastTouchTs = now;

  try {
    await ensureAudioMode();
    if (!touchSound) {
      const created = await Audio.Sound.createAsync(
        TOUCH_SOUND_ASSET,
        { shouldPlay: false, volume: 0.2, isLooping: false }
      );
      touchSound = created.sound;
    }
    await touchSound.replayAsync();
  } catch {
    // ignore touch-sound failures
  }
};

export const startAlarmSound = async () => {
  try {
    await ensureAudioMode();
    if (!alarmSound) {
      const created = await Audio.Sound.createAsync(
        ALARM_SOUND_ASSET,
        { shouldPlay: false, volume: 0.9, isLooping: true }
      );
      alarmSound = created.sound;
    }
    await alarmSound.playAsync();
  } catch {
    // ignore audio failures; UI must still work
  }
};

export const stopAlarmSound = async () => {
  try {
    if (!alarmSound) return;
    const status = await alarmSound.getStatusAsync();
    if (status.isLoaded && status.isPlaying) {
      await alarmSound.stopAsync();
    }
  } catch {
    // ignore stop failures
  }
};
