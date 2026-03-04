import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { playTouchSound, startAlarmSound, stopAlarmSound } from '../../core/audio/soundManager';
import { AppScreen } from '../../models/app.model';

type Props = {
  onChangeScreen: (screen: AppScreen) => void;
  alarmLabel: string;
  snoozeLeft: number;
  snoozeMinutes: number;
  onSnooze: () => void;
  onDismiss: () => void;
  theme: 'dark' | 'light';
};

type Challenge = {
  prompt: string;
  answer: number;
  options: number[];
};

const randomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

const shuffle = <T,>(input: T[]) => {
  const arr = [...input];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

const createChallenge = (): Challenge => {
  const add = Math.random() > 0.35;
  let a = randomInt(12, 79);
  let b = randomInt(8, 49);

  if (!add && b > a) {
    [a, b] = [b, a];
  }

  const answer = add ? a + b : a - b;
  const prompt = `${a} ${add ? '+' : '-'} ${b} = ?`;
  const deltas = [randomInt(2, 9), randomInt(10, 18)];
  const options = shuffle([answer, answer + deltas[0], Math.max(0, answer - deltas[1])]);
  return { prompt, answer, options };
};

export const RingingScreen = ({ onChangeScreen, alarmLabel, snoozeLeft, snoozeMinutes, onSnooze, onDismiss, theme }: Props) => {
  const shake = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0.6)).current;
  const [challenge, setChallenge] = useState<Challenge>(() => createChallenge());
  const [selected, setSelected] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState('');

  const challengeTone = useMemo(() => {
    if (!selected) return '';
    return selected === challenge.answer ? 'correct' : 'wrong';
  }, [challenge.answer, selected]);

  useEffect(() => {
    const shakeLoop = Animated.loop(Animated.sequence([
      Animated.timing(shake, { toValue: -5, duration: 250, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 5, duration: 250, useNativeDriver: true }),
    ]));

    const pulseLoop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 1000, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0.6, duration: 1000, useNativeDriver: true }),
    ]));

    shakeLoop.start();
    pulseLoop.start();
    return () => {
      shakeLoop.stop();
      pulseLoop.stop();
    };
  }, [pulse, shake]);

  useEffect(() => {
    void startAlarmSound();
    return () => {
      void stopAlarmSound();
    };
  }, []);

  useEffect(() => {
    setChallenge(createChallenge());
    setSelected(null);
    setSolved(false);
    setFeedback('');
  }, [alarmLabel]);

  const onSelectAnswer = (value: number) => {
    void playTouchSound();
    setSelected(value);
    if (value === challenge.answer) {
      setSolved(true);
      setFeedback('Correct answer. You can dismiss now.');
      return;
    }
    setSolved(false);
    setFeedback('Wrong answer. Try again.');
  };

  return (
    <View className="flex-1 justify-between px-6 pb-7 pt-6" style={{ backgroundColor: theme === 'dark' ? '#08080f' : '#ffffff' }}>
      <View className="overflow-hidden rounded-2xl border px-4 py-3" style={{ borderColor: theme === 'dark' ? 'rgba(124,92,252,0.2)' : '#d7d9df', backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.04)' : '#f5f7fb' }}>
        <Text className="mb-1 text-center font-dmMedium text-[11px] tracking-[2px]" style={{ color: theme === 'dark' ? '#8b89aa' : '#6b7280' }}>DISMISS CHALLENGE</Text>
        <Text className="text-center font-syneExtra text-[22px]" style={{ color: theme === 'dark' ? '#f1f0ff' : '#111827' }}>{challenge.prompt}</Text>
        <View className="mt-3 flex-row items-center justify-center gap-2">
          {challenge.options.map((option) => {
            const isSelected = selected === option;
            const isCorrect = option === challenge.answer;
            const bg = isSelected
              ? isCorrect ? 'rgba(16,185,129,0.2)' : 'rgba(244,63,94,0.2)'
              : theme === 'dark' ? 'rgba(255,255,255,0.04)' : '#ffffff';
            const border = isSelected
              ? isCorrect ? 'rgba(16,185,129,0.5)' : 'rgba(244,63,94,0.5)'
              : theme === 'dark' ? 'rgba(124,92,252,0.2)' : '#d7d9df';

            return (
              <Pressable
                key={`opt-${option}`}
                className="min-w-[68px] rounded-xl border px-3 py-2"
                style={{ backgroundColor: bg, borderColor: border }}
                onPress={() => onSelectAnswer(option)}
              >
                <Text className="text-center font-dmMedium text-[16px]" style={{ color: theme === 'dark' ? '#f1f0ff' : '#111827' }}>{option}</Text>
              </Pressable>
            );
          })}
        </View>
        <Text
          className="mt-2 text-center font-dm text-[11px]"
          style={{
            color: challengeTone === 'correct'
              ? '#10b981'
              : challengeTone === 'wrong'
                ? '#f43f5e'
                : theme === 'dark'
                  ? '#8b89aa'
                  : '#6b7280',
          }}
        >
          {feedback || 'Pick the correct answer to dismiss'}
        </Text>
      </View>

      <View className="items-center">
        <Animated.View className="mb-4 h-[200px] w-[200px] items-center justify-center rounded-full border-2 border-accent" style={{ transform: [{ scale: pulse }], opacity: pulse }}>
          <Animated.View className="h-[110px] w-[110px] items-center justify-center rounded-[35px] border border-[#9b84ff] bg-accent" style={{ transform: [{ rotate: shake.interpolate({ inputRange: [-5, 5], outputRange: ['-5deg', '5deg'] }) }] }}>
            <Text className="font-dmMedium text-xl text-white">ALARM</Text>
          </Animated.View>
        </Animated.View>

        <Text className="font-syneExtra text-[62px] leading-[64px]" style={{ color: theme === 'dark' ? '#f1f0ff' : '#111827' }}>RING</Text>
        <Text className="mt-2 font-dm text-base" style={{ color: theme === 'dark' ? '#8b89aa' : '#6b7280' }}>{alarmLabel}</Text>
      </View>

      <View>
        <Pressable
          className="mb-3 rounded-[18px] border py-4"
          style={{ borderColor: theme === 'dark' ? 'rgba(124,92,252,0.2)' : '#d7d9df', backgroundColor: snoozeLeft > 0 ? (theme === 'dark' ? 'rgba(255,255,255,0.04)' : '#f8fafc') : (theme === 'dark' ? 'rgba(255,255,255,0.02)' : '#eef2f7') }}
          onPress={() => {
            void playTouchSound();
            void stopAlarmSound();
            onSnooze();
          }}
          disabled={snoozeLeft <= 0}
        >
          <Text className="text-center font-dmMedium text-[15px]" style={{ color: snoozeLeft > 0 ? (theme === 'dark' ? '#a78bfa' : '#6d28d9') : '#9ca3af' }}>Snooze</Text>
          <Text className="text-center font-dm text-[11px]" style={{ color: theme === 'dark' ? '#8b89aa' : '#6b7280' }}>{snoozeMinutes} minutes ({snoozeLeft} left)</Text>
        </Pressable>
        <Pressable
          className="rounded-[18px] border py-4"
          style={{
            borderColor: solved ? 'rgba(244,63,94,0.3)' : 'rgba(148,163,184,0.35)',
            backgroundColor: solved ? 'rgba(244,63,94,0.12)' : (theme === 'dark' ? 'rgba(148,163,184,0.12)' : '#eef2f7'),
          }}
          onPress={() => {
            if (!solved) {
              void playTouchSound();
              setFeedback('First solve the challenge correctly.');
              return;
            }
            void playTouchSound();
            void stopAlarmSound();
            onDismiss();
          }}
        >
          <Text className="text-center font-dmMedium text-[15px]" style={{ color: solved ? '#f43f5e' : theme === 'dark' ? '#94a3b8' : '#64748b' }}>
            {solved ? 'Dismiss Alarm' : 'Solve Challenge to Dismiss'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
};
