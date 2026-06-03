/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Bell, 
  Settings, 
  Trash2, 
  Check, 
  Volume2, 
  VolumeX, 
  Flame, 
  ShieldAlert, 
  FileText,
  BadgeAlert,
  ZapOff,
  BellRing
} from 'lucide-react';
import { AlertSetting, TriggeredAlert } from '../types';
import { formatBytes } from '../utils';

interface AlertsPanelProps {
  alertSetting: AlertSetting;
  setAlertSetting: (setting: AlertSetting) => void;
  triggeredAlerts: TriggeredAlert[];
  onDismissAlert: (id: string) => void;
  onClearAllAlerts: () => void;
  totalBytesToday: number;
}

interface PresetLimit {
  mb: number;
  label: string;
  cost: string;
  note: string;
}

const PRESET_LIMITS: PresetLimit[] = [
  { mb: 150, label: '150 MB', cost: 'UGX 1,000', note: 'MTN/Airtel Daily' },
  { mb: 500, label: '500 MB', cost: 'UGX 2,500', note: 'Standard Daily' },
  { mb: 1200, label: '1.2 GB', cost: 'UGX 5,000', note: 'Gaga Wednesday' },
  { mb: 2500, label: '2.5 GB', cost: 'UGX 10,000', note: 'Weekly Chillax' },
  { mb: 5000, label: '5.0 GB', cost: 'UGX 15,000', note: 'Lyca Saver' },
  { mb: 15000, label: '15 GB', cost: 'UGX 50,000', note: 'Monthly Max' },
];

export default function AlertsPanel({
  alertSetting,
  setAlertSetting,
  triggeredAlerts,
  onDismissAlert,
  onClearAllAlerts,
  totalBytesToday,
}: AlertsPanelProps) {
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const updateSetting = <K extends keyof AlertSetting>(key: K, value: AlertSetting[K]) => {
    const next = { ...alertSetting, [key]: value };
    setAlertSetting(next);
    showTempSuccess('Settings updated successfully!');
  };

  const showTempSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 3500);
  };

  const handleCustomLimitChange = (valStr: string) => {
    const val = parseInt(valStr, 10);
    if (!isNaN(val) && val > 0) {
      updateSetting('dailyLimitMB', val);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Settings Configuration Column */}
        <div className="lg:col-span-12 xl:col-span-6 bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6">
          <div className="flex items-center space-x-2.5 border-b border-slate-800/80 pb-4">
            <Settings className="w-5 h-5 text-cyan-400" />
            <div>
              <h3 className="text-sm uppercase tracking-wider font-bold text-slate-350">Allowance Configurations</h3>
              <p className="text-xs text-slate-400">Manage daily thresholds and active limit guards</p>
            </div>
          </div>

          {/* Quick preset cards */}
          <div className="space-y-3">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Daily Cellular Limit Presets (UGX-Aligned Bundles)</label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {PRESET_LIMITS.map((preset) => {
                const isActive = alertSetting.dailyLimitMB === preset.mb;
                return (
                  <button
                    key={preset.mb}
                    onClick={() => updateSetting('dailyLimitMB', preset.mb)}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer flex flex-col items-center justify-center ${
                      isActive
                        ? 'bg-cyan-950/20 border-cyan-500 text-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.15)]'
                        : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-200 hover:bg-slate-850'
                    }`}
                  >
                    <span className="text-xs font-mono font-black">{preset.label}</span>
                    <span className={`text-[9.5px] font-bold font-mono mt-0.5 ${isActive ? 'text-white' : 'text-slate-300'}`}>
                      {preset.cost}
                    </span>
                    <span className="text-[8.5px] font-sans tracking-tight text-slate-500 uppercase mt-1 font-semibold text-center truncate w-full">
                      {preset.note}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom numeric limit */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="custom-allowance-input" className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">Custom Allowance (MB)</label>
              <input
                id="custom-allowance-input"
                type="number"
                min="10"
                max="1000000"
                value={alertSetting.dailyLimitMB}
                onChange={(e) => handleCustomLimitChange(e.target.value)}
                className="bg-slate-950 text-white font-mono text-xs border border-slate-800 rounded-xl px-4 py-3 w-full focus:outline-none focus:border-cyan-500/85 transition-all font-bold"
              />
            </div>
            <div>
              <label htmlFor="warning-threshold-select" className="text-[10px] font-bold text-slate-505 text-slate-500 uppercase tracking-widest block mb-1.5">Warning Threshold</label>
              <select
                id="warning-threshold-select"
                value={alertSetting.warningPercent}
                onChange={(e) => updateSetting('warningPercent', Number(e.target.value))}
                className="bg-slate-955 bg-slate-950 text-white font-mono text-xs border border-slate-800 rounded-xl px-4 py-3 w-full focus:outline-none focus:border-cyan-500/85 transition-all font-bold cursor-pointer"
              >
                <option value="50">50% of quota</option>
                <option value="70">70% of quota</option>
                <option value="80">80% of quota</option>
                <option value="90">90% of quota</option>
              </select>
            </div>
          </div>

          {/* Additional parameters toggles */}
          <div className="space-y-3.5 pt-4 border-t border-slate-800/80">
            <h4 className="text-[10px] font-bold text-slate-505 text-slate-500 uppercase tracking-widest mb-2">Guard Settings</h4>
            
            {/* Chime toggle */}
            <div className="flex items-center justify-between p-3.5 bg-slate-950 rounded-2xl border border-slate-850 transition-all">
              <div className="flex items-start space-x-3 pr-2">
                {alertSetting.alertSoundEnabled ? (
                  <Volume2 className="w-5 h-5 text-cyan-400 mt-0.5 shrink-0" />
                ) : (
                  <VolumeX className="w-5 h-5 text-slate-500 mt-0.5 shrink-0" />
                )}
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-slate-200 block">Synthesize Alert Chime</span>
                  <p className="text-[10.5px] text-slate-400">Sound an audit chime beat over system channels when thresholds break.</p>
                </div>
              </div>
              <button
                aria-label="Toggle chime notification audio synthesis"
                onClick={() => updateSetting('alertSoundEnabled', !alertSetting.alertSoundEnabled)}
                className={`w-10 h-6.5 rounded-full relative transition-all duration-300 self-center shrink-0 cursor-pointer ${
                  alertSetting.alertSoundEnabled ? 'bg-cyan-500' : 'bg-slate-800'
                }`}
              >
                <span className={`w-5 h-5 bg-white rounded-full absolute top-0.75 transition-all duration-300 ${
                  alertSetting.alertSoundEnabled ? 'left-4.25' : 'left-0.75'
                }`} />
              </button>
            </div>

            {/* Auto Throttle toggler */}
            <div className="flex items-center justify-between p-3.5 bg-slate-950 rounded-2xl border border-slate-850 transition-all">
              <div className="flex items-start space-x-3 pr-2">
                <ZapOff className="w-5 h-5 text-amber-400 mt-0.5 shrink-0" />
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-slate-200 block">Auto-Throttle on Ceiling</span>
                  <p className="text-[10.5px] text-slate-400">Diminish simulated speed feeds dynamically to 64 Kbps once limit is broken (100%+).</p>
                </div>
              </div>
              <button
                aria-label="Toggle auto throttling on limit exceed"
                onClick={() => updateSetting('autoThrottleOnLimit', !alertSetting.autoThrottleOnLimit)}
                className={`w-10 h-6.5 rounded-full relative transition-all duration-300 self-center shrink-0 cursor-pointer ${
                  alertSetting.autoThrottleOnLimit ? 'bg-cyan-500' : 'bg-slate-800'
                }`}
              >
                <span className={`w-5 h-5 bg-white rounded-full absolute top-0.75 transition-all duration-300 ${
                  alertSetting.autoThrottleOnLimit ? 'left-4.25' : 'left-0.75'
                }`} />
              </button>
            </div>
          </div>

          {/* Save Status Notification */}
          {successMsg && (
            <div className="bg-emerald-950/20 border border-emerald-900/60 text-emerald-400 p-3 rounded-xl text-xs flex items-center gap-2 font-medium text-emerald-300 animate-in fade-in duration-200">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}
        </div>

        {/* Real-time Alerts History Column */}
        <div className="lg:col-span-12 xl:col-span-6 bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
              <div className="flex items-center space-x-2.5">
                <Bell className="w-5 h-5 text-amber-500" />
                <div>
                  <h3 className="text-sm uppercase tracking-wider font-bold text-slate-350">Exceeded Alerts & Logs</h3>
                  <p className="text-xs text-slate-400">Chronological list of quota events triggered today</p>
                </div>
              </div>

              {triggeredAlerts.length > 0 && (
                <button
                  onClick={onClearAllAlerts}
                  className="px-3 py-1.5 bg-slate-950 hover:bg-slate-900 text-slate-300 rounded-xl hover:text-white transition-all flex items-center space-x-1.5 border border-slate-800 text-xs cursor-pointer font-bold shrink-0"
                  title="Clear alert logs"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            {/* Alerts List */}
            <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
              {triggeredAlerts.length === 0 ? (
                <div className="text-center py-12 flex flex-col items-center justify-center space-y-3">
                  <BellRing className="w-10 h-10 text-slate-700/60 animate-pulse" />
                  <div>
                    <h5 className="text-xs font-bold text-slate-400">No Alerts Surpassed</h5>
                    <p className="text-[11px] text-slate-505 text-slate-500 max-w-[240px] mx-auto mt-0.5">
                      Everything looks green! No consumption thresholds have been crossed.
                    </p>
                  </div>
                </div>
              ) : (
                triggeredAlerts.map((alert) => {
                  const isCrit = alert.type === 'critical';
                  const isWarn = alert.type === 'warning';
                  
                  return (
                    <div
                      key={alert.id}
                      className={`p-3.5 border rounded-2xl flex items-start space-x-3 transition-colors ${
                        isCrit
                          ? 'bg-rose-955 bg-rose-950/20 border-rose-900/45 text-rose-300'
                          : isWarn
                          ? 'bg-amber-955 bg-amber-950/20 border-amber-900/45 text-amber-300'
                          : 'bg-slate-950 border-slate-850'
                      }`}
                    >
                      <div className={`p-2 rounded-xl shrink-0 mt-0.5 ${
                        isCrit 
                          ? 'bg-rose-950 border border-rose-900/50 text-rose-400' 
                          : isWarn 
                          ? 'bg-amber-950 border border-amber-900/50 text-amber-500' 
                          : 'bg-slate-900 border border-slate-805 border-slate-800 text-slate-400'
                      }`}>
                        {isCrit ? (
                          <ShieldAlert className="w-4 h-4" />
                        ) : (
                          <BadgeAlert className="w-4 h-4" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0 space-y-0.5">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold text-white truncate pr-1">{alert.title}</h4>
                          <span className="text-[9px] font-mono text-slate-500 shrink-0">
                            {new Date(alert.timestamp).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-300 leading-normal">{alert.message}</p>
                        <div className="pt-2 flex justify-between text-[10px] font-mono text-slate-400">
                          <span>Volume: {formatBytes(alert.usageBytes)}</span>
                          <span>Overload Limit: {formatBytes(alert.limitBytes)}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => onDismissAlert(alert.id)}
                        className="text-[10px] text-slate-500 hover:text-slate-300 font-bold px-2 py-1.5 hover:bg-slate-800 border border-slate-800 rounded-lg transition-all cursor-pointer"
                        title="Dismiss alert"
                      >
                        Dismiss
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="border-t border-slate-850 pt-4 mt-6 flex items-start space-x-2 bg-slate-950/20 p-3 rounded-2xl">
            <Check className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <p className="text-[11px] text-slate-450 text-slate-405 text-slate-400 leading-normal">
              <strong>Simulating warning triggers:</strong> Total cellular data usage behaves dynamically. By modifying these alarm settings, warning and critical badges re-evaluate instantly relative to your real-time total of {formatBytes(totalBytesToday)}.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
