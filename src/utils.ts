/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppDataUsage, UsageHistoryRecord } from './types';

/**
 * Formats a byte number to a beautiful, human-readable string.
 */
export function formatBytes(bytes: number, decimals: number = 2): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

/**
 * Formats a speed in Bits per Second (bps) or Bytes per Second to standard communication rates (Mbps, Kbps)
 */
export function formatSpeed(bytesPerSec: number): string {
  const bitsPerSec = bytesPerSec * 8; // Convert bytes to bits
  if (bitsPerSec === 0) return '0 bps';
  if (bitsPerSec >= 1000000000) {
    return (bitsPerSec / 1000000000).toFixed(1) + ' Gbps';
  }
  if (bitsPerSec >= 1000000) {
    return (bitsPerSec / 1000000).toFixed(1) + ' Mbps';
  }
  if (bitsPerSec >= 1000) {
    return (bitsPerSec / 1000).toFixed(0) + ' Kbps';
  }
  return bitsPerSec.toFixed(0) + ' bps';
}

/**
 * Plays a synthesized custom audio alert chime using Web Audio API in sandbox-compatible fashion.
 */
export function playChime(type: 'warning' | 'critical' | 'success' = 'warning'): void {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    
    // Safety check: is it interactive? user may need to interact with webpage first.
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    const now = ctx.currentTime;
    
    if (type === 'warning') {
      // Warm synth warning pitch double-beep
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now); // C5
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.2, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      
      osc.start(now);
      
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(523.25, now + 0.25);
      gain2.gain.setValueAtTime(0, now + 0.25);
      gain2.gain.linearRampToValueAtTime(0.2, now + 0.3);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      
      osc2.start(now + 0.25);
      
      osc.stop(now + 0.21);
      osc2.stop(now + 0.51);
    } else if (type === 'critical') {
      // Alarm triad synthesizer chords to represent urgent notification
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(392.00, now); // G4
      osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.3); // E5
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.3, now + 0.05);
      gain.gain.linearRampToValueAtTime(0.3, now + 0.2);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      
      osc.start(now);
      osc.stop(now + 0.65);
    } else {
      // Gentle chime for success limit reset or target configuration
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now); // D5
      osc.frequency.setValueAtTime(880.00, now + 0.1); // A5
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.15, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      
      osc.start(now);
      osc.stop(now + 0.35);
    }
  } catch (error) {
    console.debug('AudioContext not allowed or unsupported yet:', error);
  }
}

/**
 * Creates default active applications list with base bytes matching realistic mobile distribution.
 */
export function getInitialAppUsage(): AppDataUsage[] {
  return [
    {
      id: 'youtube',
      name: 'YouTube Video (MTN/Airtel Gaga Video)',
      category: 'Streaming',
      bytesUsed: 4294967296 * 2.1, // ~9.02 GB
      iconName: 'Youtube',
      isBackgroundRestricted: false,
      activityRateMultiplier: 1.5,
    },
    {
      id: 'tiktok',
      name: 'TikTok Uganda (Social Gaga Bundle)',
      category: 'Social',
      bytesUsed: 4294967296 * 1.6, // ~6.8 GB
      iconName: 'Instagram', // general substitute
      isBackgroundRestricted: false,
      activityRateMultiplier: 1.3,
    },
    {
      id: 'whatsapp',
      name: 'WhatsApp (Free Media & Chat)',
      category: 'Social',
      bytesUsed: 1024 * 1024 * 720, // 720 MB
      iconName: 'MessageSquare',
      isBackgroundRestricted: false,
      activityRateMultiplier: 0.35,
    },
    {
      id: 'mtnmomo',
      name: 'MTN MoMo (Mobile Money pay)',
      category: 'Web & Utilities',
      bytesUsed: 1024 * 1024 * 140, // 140 MB
      iconName: 'Smartphone',
      isBackgroundRestricted: false,
      activityRateMultiplier: 0.2,
    },
    {
      id: 'airtelmoney',
      name: 'Airtel Money Uganda Cashless',
      category: 'Web & Utilities',
      bytesUsed: 1024 * 1024 * 115, // 115 MB
      iconName: 'Smartphone',
      isBackgroundRestricted: false,
      activityRateMultiplier: 0.18,
    },
    {
      id: 'safeboda',
      name: 'SafeBoda Rides & Deliveries',
      category: 'Web & Utilities',
      bytesUsed: 1024 * 1024 * 280, // 280 MB
      iconName: 'Globe',
      isBackgroundRestricted: false,
      activityRateMultiplier: 0.45,
    },
    {
      id: 'jumia',
      name: 'Jumia Uganda Express Shopping',
      category: 'Web & Utilities',
      bytesUsed: 1024 * 1024 * 340, // 340 MB
      iconName: 'Camera',
      isBackgroundRestricted: false,
      activityRateMultiplier: 0.3,
    },
    {
      id: 'sysupdate',
      name: 'OS Uganda Carrier Services',
      category: 'System',
      bytesUsed: 1024 * 1024 * 540, // 540 MB
      iconName: 'Cpu',
      isBackgroundRestricted: true,
      activityRateMultiplier: 0.1,
    },
  ];
}

/**
 * Generates mock daily historical cellular telemetry log coordinates.
 */
export function getHistoryData(daysCount: number = 7, dailyLimitMB: number = 2000): UsageHistoryRecord[] {
  const data: UsageHistoryRecord[] = [];
  const limitBytes = dailyLimitMB * 1024 * 1024;
  const now = new Date();
  
  for (let i = daysCount - 1; i >= 0; i--) {
    const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const dayStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    
    // Vary the cellular data usage logic (some days over limits!)
    let varianceFactor = 0.4 + Math.random() * 0.8;
    // Inject a peak day where they burst past limit
    if (i === 4) varianceFactor = 1.15;
    if (i === 1) varianceFactor = 0.92;
    
    data.push({
      date: dayStr,
      bytesUsed: Math.floor(limitBytes * varianceFactor),
      limitBytes: limitBytes,
    });
  }
  return data;
}
