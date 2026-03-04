export type Alarm = {
  id: string;
  hour: number;
  minute: number;
  period: 'AM' | 'PM';
  label: string;
  days: boolean[];
  enabled: boolean;
  snoozeMinutes: number;
  snoozeLimit: number;
};
