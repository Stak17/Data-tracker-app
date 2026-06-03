/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Play, 
  Square, 
  Video, 
  Gamepad, 
  CloudLightning, 
  Download, 
  Music, 
  Globe, 
  Cpu, 
  Flame,
  MousePointer,
  HelpCircle,
  Lightbulb
} from 'lucide-react';
import { SimActivity } from '../types';
import { formatBytes, formatSpeed } from '../utils';

interface SimulatorProps {
  currentActivity: SimActivity | null;
  setCurrentActivity: (act: SimActivity | null) => void;
  isSimulating: boolean;
  setIsSimulating: (sim: boolean) => void;
  simSpeedMultiplier: number;
  setSimSpeedMultiplier: (mul: number) => void;
  accumulatedSessionBytes: number;
  dataSaverEnabled: boolean;
}

const SIMULATOR_ACTIVITIES: SimActivity[] = [
  {
    id: 'hd_video',
    name: 'Gaga Video Steam (YouTube/Netflix)',
    category: 'Streaming',
    downloadSpeedBps: 1024 * 1024 * 3.2, // 3.2 MB/s
    uploadSpeedBps: 1024 * 85, // 85 KB/s
    label: 'HD Video stream utilizing promo MTN/Airtel Gaga Video allowance',
    iconName: 'Video',
  },
  {
    id: 'social_scroll',
    name: 'Gaga Social Scrolling (TikTok/IG)',
    category: 'Social',
    downloadSpeedBps: 1024 * 1024 * 1.8, // 1.8 MB/s
    uploadSpeedBps: 1024 * 280, // 280 KB/s
    label: 'Daily TikTok loops and Instagram feeds under Chillax/Gaga bundles',
    iconName: 'Flame',
  },
  {
    id: 'web_surf',
    name: 'SafeBoda & MoMo utilities',
    category: 'Web & Utilities',
    downloadSpeedBps: 1024 * 380, // 380 KB/s
    uploadSpeedBps: 1024 * 45, // 45 KB/s
    label: 'Hailing rides in Kampala, ordering Jumia, or processing MoMo pay',
    iconName: 'Globe',
  },
  {
    id: 'hifi_music',
    name: 'Spotify & Audiomack Streaming',
    category: 'Streaming',
    downloadSpeedBps: 1024 * 210, // 210 KB/s
    uploadSpeedBps: 1024 * 12, // 12 KB/s
    label: 'Streaming Afrobeats, local Ugandan hits, and podcasts',
    iconName: 'Music',
  },
  {
    id: 'co_op_game',
    name: 'Multiplayer Mobile Gaming',
    category: 'Gaming',
    downloadSpeedBps: 1024 * 120, // 120 KB/s
    uploadSpeedBps: 1024 * 90, // 90 KB/s
    label: 'Latency-sensitive competitive matchmaking (Free Fire or PUBG Mobile)',
    iconName: 'Gamepad',
  },
  {
    id: 'sys_patch',
    name: 'OS Security Updates (OTA System)',
    category: 'System',
    downloadSpeedBps: 1024 * 1024 * 8.5, // 8.5 MB/s
    uploadSpeedBps: 1024 * 150, // 150 KB/s
    label: 'Forced system firmware download (Avoid this without unlimited Wi-Fi!)',
    iconName: 'Cpu',
  },
];

export default function Simulator({
  currentActivity,
  setCurrentActivity,
  isSimulating,
  setIsSimulating,
  simSpeedMultiplier,
  setSimSpeedMultiplier,
  accumulatedSessionBytes,
  dataSaverEnabled,
}: SimulatorProps) {

  const handleStartSimulation = (activity: SimActivity) => {
    setCurrentActivity(activity);
    setIsSimulating(true);
  };

  const handleStopSimulation = () => {
    setIsSimulating(false);
    setCurrentActivity(null);
  };

  const getIconComponent = (iconName: string) => {
    switch (iconName) {
      case 'Video': return <Video className="w-5 h-5 text-purple-400" />;
      case 'Gamepad': return <Gamepad className="w-5 h-5 text-emerald-400" />;
      case 'Flame': return <Flame className="w-5 h-5 text-rose-450 text-rose-405 text-rose-400" />;
      case 'Music': return <Music className="w-5 h-5 text-pink-400" />;
      case 'Globe': return <Globe className="w-5 h-5 text-blue-400" />;
      case 'Cpu': return <Cpu className="w-5 h-5 text-amber-400" />;
      default: return <Download className="w-5 h-5 text-slate-400" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Simulation Control Core Panel */}
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-sm uppercase tracking-wider font-bold text-slate-350 flex items-center gap-2">
                <CloudLightning className="w-5 h-5 text-yellow-500 animate-pulse" />
                <span>Simulation Command Center</span>
              </h3>
              <p className="text-xs text-slate-400">Emulate real cellular data usage scenarios to test alert warning limits</p>
            </div>

            {/* Stop active run globally */}
            {isSimulating && (
              <button
                onClick={handleStopSimulation}
                className="flex items-center space-x-2 bg-rose-600 hover:bg-rose-700 font-bold text-xs text-white px-4 py-2 rounded-xl border border-rose-500 transition-all cursor-pointer shadow-[0_0_12px_rgba(244,63,94,0.15)]"
              >
                <Square className="w-3.5 h-3.5 fill-white" />
                <span>Terminate Sim</span>
              </button>
            )}
          </div>

          {/* Active Flow Status card */}
          {isSimulating && currentActivity ? (
            <div className="bg-gradient-to-r from-cyan-950/20 via-slate-950/80 to-slate-950/40 border border-cyan-850/30 rounded-2xl p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-xl animate-pulse"></div>
              
              <div className="flex items-start justify-between">
                <div className="flex space-x-3">
                  <div className="p-3 bg-slate-955 bg-slate-950 border border-slate-850 rounded-xl text-cyan-400 shrink-0">
                    {getIconComponent(currentActivity.iconName)}
                  </div>
                  <div>
                    <span className="text-[9px] font-bold tracking-wider uppercase font-mono px-2 py-0.5 rounded bg-cyan-955 bg-cyan-950 border border-cyan-900 text-cyan-400">
                      {currentActivity.category}
                    </span>
                    <h4 className="text-sm font-bold text-white mt-1.5 font-mono uppercase tracking-wide">{currentActivity.name}</h4>
                    <span className="text-xs text-slate-400">{currentActivity.label}</span>
                  </div>
                </div>

                {/* Animated pulsing indicators */}
                <div className="flex items-center space-x-1 font-mono text-[9px] text-emerald-400 bg-emerald-950/60 border border-emerald-900/40 px-2.5 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span className="font-bold tracking-wider">FLOWING</span>
                </div>
              </div>

              {/* Multiplier Slider Speed Boost */}
              <div className="mt-5 pt-4 border-t border-slate-850 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-semibold flex items-center gap-1.5 font-sans">
                    <MousePointer className="w-3.5 h-3.5 text-slate-500" />
                    Simulation Sourcing Speed:
                  </span>
                  <span className="font-mono text-cyan-400 font-bold bg-slate-950 px-2.5 py-0.5 rounded-full border border-slate-800 text-[11px]">
                    {dataSaverEnabled ? '0.5x (Data Saver Capped)' : `${simSpeedMultiplier}x Warp multiplier`}
                  </span>
                </div>
                
                <div className="flex items-center space-x-3">
                  <span className="text-[10px] font-mono text-slate-500">1x (Real Rate)</span>
                  <input
                    type="range"
                    min="1"
                    max="100"
                    step="5"
                    value={dataSaverEnabled ? 1 : simSpeedMultiplier}
                    disabled={dataSaverEnabled}
                    onChange={(e) => setSimSpeedMultiplier(Number(e.target.value))}
                    className={`flex-1 accent-cyan-400 bg-slate-950 rounded-lg appearance-none h-1.5 border border-slate-800 transition-all ${dataSaverEnabled ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'}`}
                  />
                  <span className="text-[10px] font-mono text-cyan-400 font-bold">100x (Extreme test)</span>
                </div>
                
                {dataSaverEnabled ? (
                  <p className="text-[10.5px] leading-relaxed text-amber-400 bg-amber-950/20 border border-amber-900/40 p-2.5 rounded-xl font-semibold animate-pulse">
                    ⚠️ <strong>Data Saver Active:</strong> The global speed multiplier is capped at <strong>0.5x</strong>. All active and future simulations use 50% less data to stay within your daily allowance limits.
                  </p>
                ) : (
                  <p className="text-[10.5px] leading-relaxed text-slate-400 italic">
                    * Warp factor accelerates traffic volume. At <strong>100x warp</strong>, an hour of premium HD video streaming runs in under a minute, raising cellular bytes quickly to test daily limit threshold notifications.
                  </p>
                )}
              </div>

              {/* Speed rate bars */}
              <div className="grid grid-cols-2 gap-4 mt-5 pt-4 border-t border-slate-850 text-xs font-mono">
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-900">
                  <span className="text-[10px] text-slate-500 uppercase block mb-0.5">Simulated Down Link</span>
                  <p className="text-sm font-extrabold text-slate-200">
                    {formatSpeed(currentActivity.downloadSpeedBps * (dataSaverEnabled ? 0.5 : simSpeedMultiplier))}
                  </p>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-900">
                  <span className="text-[10px] text-slate-505 text-slate-500 uppercase block mb-0.5">Simulated Up Link</span>
                  <p className="text-sm font-extrabold text-slate-200">
                    {formatSpeed(currentActivity.uploadSpeedBps * (dataSaverEnabled ? 0.5 : simSpeedMultiplier))}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-950/40 rounded-2xl p-8 border border-dashed border-slate-800 text-center flex flex-col items-center justify-center space-y-3 min-h-[200px]">
              <div className="p-3 bg-slate-900 rounded-full text-slate-400 border border-slate-800">
                <Square className="w-8 h-8 opacity-60" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-300">No Traffic Active</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                  Start an app-simulation activity below to generate cellular mobile traffic and watch cellular consumption tick.
                </p>
              </div>
            </div>
          )}

          {/* Table list of emulator workflows */}
          <div className="space-y-3">
            <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Available Activities</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {SIMULATOR_ACTIVITIES.map((activity) => {
                const isCurrent = currentActivity?.id === activity.id;
                return (
                  <div
                    key={activity.id}
                    className={`p-4 border rounded-2xl flex items-start justify-between space-x-3 transition-colors ${
                      isCurrent
                        ? 'bg-cyan-950/10 border-cyan-500/50'
                        : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex space-x-2.5">
                      <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl shrink-0 mt-0.5">
                        {getIconComponent(activity.iconName)}
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[9px] font-mono bg-slate-900 text-slate-405 text-slate-400 px-1.5 py-0.5 rounded border border-slate-800 font-semibold uppercase">
                          {activity.category}
                        </span>
                        <h5 className="text-xs font-bold text-white mt-1.5">{activity.name}</h5>
                        <p className="text-[10px] leading-tight text-slate-405 text-slate-400 mt-0.5">{activity.label}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleStartSimulation(activity)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                        isCurrent
                          ? 'bg-transparent text-cyan-400 border border-cyan-500/40 hover:bg-cyan-950/30'
                          : 'bg-cyan-500 text-slate-950 hover:bg-cyan-450 hover:bg-cyan-400 font-bold shadow-[0_2px_8px_rgba(6,182,212,0.15)]'
                      }`}
                    >
                      {isCurrent ? 'Running' : 'Run'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sidebar session total logs */}
        <div className="lg:col-span-4 bg-slate-900/60 backdrop-blur-md border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
          <div className="space-y-5">
            <div>
              <h3 className="text-sm font-bold text-slate-200">Telemetry Stats</h3>
              <p className="text-[11px] text-slate-400">Total volume generated during this emulator session.</p>
            </div>

            <div className="space-y-3">
              <div className="bg-slate-950/70 p-4 border border-slate-850 rounded-xl text-center">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Session Total</span>
                <span className="text-3xl font-black font-mono text-cyan-400 tracking-tight block my-1">
                  {formatBytes(accumulatedSessionBytes)}
                </span>
                <span className="text-[10px] font-bold text-slate-500 tracking-wide block">
                  Simulated Cellular Bytes
                </span>
              </div>

              <div className="space-y-2 text-xs font-mono">
                <div className="flex justify-between p-2 bg-slate-900/45 rounded-lg">
                  <span className="text-slate-450 text-slate-400">STATE:</span>
                  <span className={isSimulating ? 'text-emerald-450 font-bold text-emerald-400 animate-pulse' : 'text-slate-500 font-semibold'}>
                    {isSimulating ? 'Simulating' : 'Offline'}
                  </span>
                </div>
                <div className="flex justify-between p-2 bg-slate-900/45 rounded-lg">
                  <span className="text-slate-450 text-slate-400">LATENCY:</span>
                  <span className="text-slate-200 font-bold">{isSimulating ? '14 ms' : '--'}</span>
                </div>
                <div className="flex justify-between p-2 bg-slate-900/45 rounded-lg">
                  <span className="text-slate-450 text-slate-400">BANDWIDTH LIMIT:</span>
                  <span className="text-rose-400 font-bold">Unthrottled</span>
                </div>
              </div>
            </div>

            <div className="bg-cyan-950/15 border border-cyan-850/60 p-4 rounded-xl flex items-start space-x-3.5">
              <Lightbulb className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="text-[11.5px] text-slate-300 leading-relaxed">
                <strong className="font-bold text-white block mb-0.5">Testing the Tracker Alert system:</strong>
                Go to the <strong>"Limits & Alerts"</strong> tab, set a strict daily allowance (e.g., 50 MB), and turn on <em>HD Video Streaming</em> with a 50x multiplier. You will instantly hear/see the threshold warning alert trigger!
              </div>
            </div>
          </div>

          <div className="border-t border-slate-801 border-slate-800/80 pt-4 mt-6 text-center text-[10px] font-mono text-slate-500">
            SIM telemetry tracker v4.1.1
          </div>
        </div>

      </div>
    </div>
  );
}
