/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface AppDataUsage {
  id: string;
  name: string;
  category: 'Streaming' | 'Social' | 'Web & Utilities' | 'Gaming' | 'System';
  bytesUsed: number;
  iconName: string;
  isBackgroundRestricted: boolean;
  activityRateMultiplier: number; // Consumption rate in simulator
}

export interface AlertSetting {
  dailyLimitMB: number;
  warningPercent: number;
  criticalPercent: number;
  vibrateEnabled: boolean;
  alertSoundEnabled: boolean;
  autoThrottleOnLimit: boolean;
  resetCycleHour: number;
}

export interface TriggeredAlert {
  id: string;
  timestamp: string;
  type: 'warning' | 'critical' | 'info';
  title: string;
  message: string;
  usageBytes: number;
  limitBytes: number;
  isRead: boolean;
}

export interface UsageHistoryRecord {
  date: string;
  bytesUsed: number;
  limitBytes: number;
}

export interface SimActivity {
  id: string;
  name: string;
  category: 'Streaming' | 'Social' | 'Web & Utilities' | 'Gaming' | 'System';
  downloadSpeedBps: number; // speed dynamic base in bytes per second
  uploadSpeedBps: number;
  label: string;
  iconName: string;
}
