/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Wifi, 
  TrendingUp, 
  AlertTriangle, 
  Clock, 
  ShieldAlert, 
  Database, 
  Zap, 
  HelpCircle,
  Activity,
  Smartphone,
  Info
} from 'lucide-react';
import { AppDataUsage, AlertSetting, UsageHistoryRecord } from '../types';
import { formatBytes, formatSpeed } from '../utils';

interface DashboardProps {
  totalBytesToday: number;
  limitBytes: number;
  alertSetting: AlertSetting;
  appUsageList: AppDataUsage[];
  historyRecord: UsageHistoryRecord[];
  activeSpeedBps: number;
  networkType: '5G' | '4G LTE' | '3G';
  setNetworkType: (type: '5G' | '4G LTE' | '3G') => void;
  carrierName: string;
  setCarrierName: (name: string) => void;
  dataSaverEnabled: boolean;
  setDataSaverEnabled: (enabled: boolean) => void;
}

export default function Dashboard({
  totalBytesToday,
  limitBytes,
  alertSetting,
  appUsageList,
  historyRecord,
  activeSpeedBps,
  networkType,
  setNetworkType,
  carrierName,
  setCarrierName,
  dataSaverEnabled,
  setDataSaverEnabled,
}: DashboardProps) {
  const [hoveredHistoryIndex, setHoveredHistoryIndex] = useState<number | null>(null);
  
  // Percentages and visual calculations
  const usageMB = totalBytesToday / (1024 * 1024);
  const limitMB = limitBytes / (1024 * 1024);
  const pctUsed = Math.min((totalBytesToday / limitBytes) * 100, 100);
  const rawPct = (totalBytesToday / limitBytes) * 100;
  
  const isWarning = rawPct >= alertSetting.warningPercent && rawPct < alertSetting.criticalPercent;
  const isCritical = rawPct >= alertSetting.criticalPercent;
  const isExceeded = totalBytesToday >= limitBytes;

  // Determine accent color
  let accentColorClass = 'text-cyan-400';
  let accentBgClass = 'bg-cyan-500';
  let accentBorderClass = 'border-cyan-500/20';
  let accentProgressColor = '#06b6d4'; // cyan

  if (isExceeded || isCritical) {
    accentColorClass = 'text-rose-400 animate-pulse';
    accentBgClass = 'bg-rose-500';
    accentBorderClass = 'border-rose-500/20';
    accentProgressColor = '#f43f5e'; // rose
  } else if (isWarning) {
    accentColorClass = 'text-amber-400';
    accentBgClass = 'bg-amber-500';
    accentBorderClass = 'border-amber-500/20';
    accentProgressColor = '#f59e0b'; // amber
  }

  // Circular progress math
  const strokeRadius = 110;
  const circumference = 2 * Math.PI * strokeRadius;
  const strokeDashoffset = circumference - (pctUsed / 100) * circumference;

  // Speedometer calculation (Map active bps 100Mbps -> max dial angle)
  const maxSpeedBps = 150 * 1000 * 1000 / 8; // 150 Mbps max simulated speed
  const speedPct = Math.min((activeSpeedBps / maxSpeedBps) * 100, 100);
  // Speedometer arc: from 225 deg to 135 deg (270 degrees total)
  const speedometerCircumference = 2 * Math.PI * 50;
  // Arc is 3/4 circle
  const speedStrokeOffset = speedometerCircumference - (speedPct / 100) * (speedometerCircumference * 0.75);

  // SVG Chart Height and Width for Historical Consumption
  const chartHeight = 120;
  const chartWidth = 500;
  const padding = 20;

  // Find max value in history to scale graph coordinates
  const maxHistoryValue = Math.max(
    ...historyRecord.map(h => Math.max(h.bytesUsed, h.limitBytes)),
    totalBytesToday,
    1024 * 1024 * 10 // Safe default
  );

  return (
    <div className="space-y-6">
      {/* Top Telemetry Header & Quick Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Module 1: Telemetry Diagnostics */}
        <div id="telemetry-diagnostics-card" className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Smartphone className="w-5 h-5 text-cyan-400" />
              <span className="text-xs uppercase tracking-wider font-bold text-slate-400">Carrier Interface</span>
            </div>
            <div className="flex items-center bg-slate-950 border border-slate-800 rounded-full px-2.5 py-1 select-none">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse mr-2"></span>
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-300 font-bold">MONITORING</span>
            </div>
          </div>
          
          <div className="space-y-4 my-2">
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Carrier Provider</label>
              <select 
                value={carrierName}
                onChange={(e) => setCarrierName(e.target.value)}
                className="bg-slate-950 text-slate-250 text-slate-200 text-xs font-mono border border-slate-800 rounded-xl px-3 py-2 w-full focus:outline-none focus:border-cyan-500 transition-colors font-medium cursor-pointer"
              >
                <option value="MTN Uganda">MTN Uganda</option>
                <option value="Airtel Uganda">Airtel Uganda</option>
                <option value="LycaMobile UG">LycaMobile Uganda</option>
                <option value="Smile Telecom">Smile Telecom</option>
                <option value="UTCL Telecom">UTCL Uganda</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">Network Band</label>
              <div className="grid grid-cols-3 gap-2">
                {(['5G', '4G LTE', '3G'] as const).map((tech) => (
                  <button
                    key={tech}
                    onClick={() => setNetworkType(tech)}
                    className={`text-[10px] font-mono uppercase py-2 rounded-xl font-bold border transition-colors cursor-pointer ${
                      networkType === tech
                        ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.25)]'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-850'
                    }`}
                  >
                    {tech}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-800/80 pt-3 mt-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">Global Telemetry</label>
              <div className="flex items-center justify-between bg-slate-950 p-2.5 px-3.5 rounded-2xl border border-slate-800">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${dataSaverEnabled ? 'bg-cyan-400 animate-pulse' : 'bg-slate-700'}`} />
                  <div>
                    <span className="text-[11px] font-bold text-slate-350 text-slate-300 block leading-none">Data Saver</span>
                    <span className="text-[9px] text-slate-550 text-slate-500 font-bold block mt-0.5 uppercase tracking-tight">Cap sim warp at 0.5x (-50%)</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDataSaverEnabled(!dataSaverEnabled)}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    dataSaverEnabled ? 'bg-cyan-500' : 'bg-slate-850'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-slate-950 shadow ring-0 transition duration-250 ease-in-out ${
                      dataSaverEnabled ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="bg-amber-950/20 border border-amber-900/40 p-3.5 rounded-2xl flex items-start space-x-2.5 mt-2">
              <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <div className="text-[10.5px] leading-relaxed text-slate-300 space-y-0.5 font-sans">
                <strong className="text-amber-400 block uppercase text-[9.5px] tracking-wide">MoMo & Airtime Swallow Shield:</strong>
                <span>At local Pay-As-You-Go rates of ~UGX 200/MB, running the current {formatBytes(totalBytesToday)} session without an active bundle would consume airtime worth <strong className="text-white">UGX {(usageMB * 200).toLocaleString(undefined, {maximumFractionDigits: 0})}</strong>! Activate bundles or let Data Saver defend your cash flow.</span>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-800/80 pt-4 mt-4 flex items-center justify-between text-[11px] text-slate-500 font-mono">
            <span className="flex items-center gap-1.5">
              <Wifi className="w-3.5 h-3.5 text-cyan-500" /> SIM Slot A (eSIM)
            </span>
            <span>-92 dBm (Excellent)</span>
          </div>
        </div>

        {/* Module 2: Gauge & Remaining Data */}
        <div id="gauge-container-card" className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col items-center justify-center md:col-span-1 relative overflow-hidden">
          
          {/* Circular progress display */}
          <div className="relative flex items-center justify-center w-56 h-56 my-2">
            <svg className="w-full h-full transform -rotate-90">
              {/* Radial gradient backing for progress */}
              <circle
                cx="110"
                cy="110"
                r={strokeRadius}
                fill="transparent"
                stroke="rgba(30, 41, 59, 0.2)"
                strokeWidth="12"
              />
              <circle
                cx="110"
                cy="110"
                r={strokeRadius}
                fill="transparent"
                stroke={accentProgressColor}
                strokeWidth="12"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="transition-all duration-300"
                style={{ strokeDashoffset }}
              />
            </svg>

            {/* Content inside the gauge circle */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
              <Activity className={`w-5 h-5 mb-1 ${accentColorClass}`} />
              
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Today's Usage</span>
              <span className="text-3xl font-extrabold text-slate-50 font-mono my-0.5 tracking-tight">
                {formatBytes(totalBytesToday, 1).split(' ')[0]}
                <span className="text-sm font-semibold text-slate-400 ml-0.5">
                  {formatBytes(totalBytesToday, 1).split(' ')[1]}
                </span>
              </span>
              
              <div className="flex items-center text-[10px] font-bold text-slate-400 gap-1 border border-slate-800 rounded-lg px-2 py-0.5 mt-1 bg-slate-950/80">
                <span className="text-slate-500 uppercase">Limit:</span>
                <span className="font-mono text-slate-350 text-slate-300">{formatBytes(limitBytes, 0)}</span>
              </div>

              <div className="mt-2 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase font-mono tracking-wider bg-slate-950 border border-slate-800">
                {rawPct >= 100 ? (
                  <span className="text-rose-400 flex items-center gap-1">
                    <ShieldAlert className="w-3 h-3" /> Exceeded!
                  </span>
                ) : isCritical ? (
                  <span className="text-rose-400 flex items-center gap-1">
                    <ShieldAlert className="w-3 h-3 animate-pulse" /> Critical ({rawPct.toFixed(0)}%)
                  </span>
                ) : isWarning ? (
                  <span className="text-amber-400 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" /> Warning ({rawPct.toFixed(0)}%)
                  </span>
                ) : (
                  <span className="text-cyan-400 flex items-center gap-1">
                    <Database className="w-3 h-3" /> Normal ({rawPct.toFixed(0)}%)
                  </span>
                )}
              </div>
            </div>
          </div>
          
          <div className="w-full grid grid-cols-2 gap-2 border-t border-slate-800/80 pt-4 mt-2">
            <div className="text-center border-r border-slate-800">
              <span className="text-[10px] font-bold text-slate-500 uppercase block tracking-wider">Remaining</span>
              <span className={`text-sm font-mono font-bold ${isExceeded ? 'text-slate-500' : 'text-slate-200'}`}>
                {isExceeded ? '0 MB' : formatBytes(Math.max(0, limitBytes - totalBytesToday), 1)}
              </span>
            </div>
            <div className="text-center">
              <span className="text-[10px] font-bold text-slate-500 uppercase block tracking-wider">Percent Used</span>
              <span className={`text-sm font-mono font-bold ${accentColorClass}`}>
                {rawPct.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        {/* Module 3: Speed dial, live activity stats */}
        <div id="network-speed dial-card" className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <Zap className="w-5 h-5 text-yellow-500" />
              <span className="text-xs uppercase tracking-wider font-bold text-slate-400">Live Traffic Speed</span>
            </div>
            <span className="text-[10px] font-mono text-cyan-400 bg-slate-950 border border-slate-800 px-2 py-0.5 rounded-full uppercase font-bold">
              Broadband
            </span>
          </div>

          <div className="flex flex-col items-center justify-center my-2">
            <div className="relative w-40 h-24 flex items-center justify-center">
              {/* Arc speed needle dial */}
              <svg className="w-24 h-24 transform overflow-visible">
                <circle
                  cx="48"
                  cy="48"
                  r="40"
                  fill="transparent"
                  stroke="rgba(30, 41, 59, 0.2)"
                  strokeWidth="8"
                  strokeDasharray={2 * Math.PI * 40}
                  strokeDashoffset={2 * Math.PI * 40 * 0.25} // 3/4 circle
                  className="rotate-135 transform-gpu origin-[48px_48px]"
                />
                <circle
                  cx="48"
                  cy="48"
                  r="40"
                  fill="transparent"
                  stroke="#06b6d4"
                  strokeWidth="8"
                  strokeDasharray={2 * Math.PI * 40}
                  strokeDashoffset={2 * Math.PI * 40 * 0.25 + (2 * Math.PI * 40 * 0.75 * (1 - speedPct/100))}
                  strokeLinecap="round"
                  className="rotate-135 transform-gpu origin-[48px_48px] transition-all duration-300"
                />
              </svg>
              
              <div className="absolute inset-0 flex flex-col items-center justify-center pt-2">
                <span className="text-2xl font-black font-mono text-white tracking-tighter">
                  {formatSpeed(activeSpeedBps).split(' ')[0]}
                </span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest -mt-1">
                  {formatSpeed(activeSpeedBps).split(' ')[1]}
                </span>
              </div>
            </div>

            <p className="text-center text-[11px] text-slate-400 flex items-center justify-center gap-1.5 bg-slate-950 border border-slate-800 rounded-full px-4 py-1 mt-2">
              <span className={`w-1.5 h-1.5 rounded-full ${activeSpeedBps > 0 ? 'bg-emerald-400 animate-ping' : 'bg-slate-600'}`}></span>
              {activeSpeedBps > 0 ? (
                <span className="font-semibold text-slate-300">Actively processing...</span>
              ) : (
                <span className="text-slate-400 font-medium">Telemetry standby</span>
              )}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[10px] font-mono border-t border-slate-800/80 pt-4 mt-2 bg-slate-950/40 p-2.5 rounded-xl">
            <div className="text-left">
              <span className="text-slate-500 uppercase block">BANDWIDTH</span>
              <span className="font-bold text-slate-300">{networkType} Active</span>
            </div>
            <div className="text-right">
              <span className="text-slate-500 uppercase block">RECORD PEAK</span>
              <span className="font-bold text-emerald-400">112 Mbps</span>
            </div>
          </div>
        </div>

      </div>

      {/* Exceeded alert banner warning */}
      {isExceeded && (
        <div className="bg-rose-950/20 border border-rose-900 rounded-3xl p-6 flex items-start space-x-4 relative overflow-hidden">
          <div className="p-3 bg-rose-500/10 text-rose-400 rounded-xl mt-0.5 border border-rose-500/20">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div className="flex-1 space-y-1">
            <h4 className="text-rose-200 font-extrabold text-sm uppercase tracking-wide">Daily Limit Exceeded!</h4>
            <p className="text-xs text-rose-300/90 leading-relaxed font-semibold">
              Your cellular mobile data usage has reached <span className="font-bold underline text-rose-100">{formatBytes(totalBytesToday)}</span>, which is above your set daily allowance of <span className="font-bold text-rose-100">{formatBytes(limitBytes)}</span>. Data simulation is throttled, and some carriers may bill additional overages.
            </p>
            <div className="pt-1 flex items-center space-x-4">
              <div className="text-xs font-mono text-rose-300">
                Overage Volume: <strong className="font-black text-white">{formatBytes(Math.max(0, totalBytesToday - limitBytes))}</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Module 4: Cellular Usage Graph Historical Overviews (7-days) */}
      <div id="historical-data-chart-card" className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-3">
          <div>
            <h3 className="text-sm uppercase tracking-wider font-bold text-slate-350 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-cyan-400" />
              <span>Cellular History (Recent Days)</span>
            </h3>
            <p className="text-xs text-slate-400">Comparison of actual daily cellular usage vs your custom limitation allowances</p>
          </div>
          <div className="flex space-x-4 text-xs font-semibold">
            <div className="flex items-center gap-1.5 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800">
              <span className="w-3 h-3 rounded bg-cyan-500 inline-block"></span>
              <span className="text-slate-300 font-mono text-[10px]">Actual Usage</span>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800">
              <span className="w-3 h-1.5 border-t-2 border-dashed border-rose-500 inline-block"></span>
              <span className="text-slate-300 font-mono text-[10px]">Alert Limit</span>
            </div>
          </div>
        </div>

        {/* Dynamic Pure SVG Multi-Day Bar Graph */}
        <div className="w-full overflow-x-auto pt-2 pb-1">
          <div className="min-w-[600px] relative px-2">
            
            {/* SVG Content Area */}
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-auto overflow-visible select-none">
              
              {/* Horizontal Reference Grid Lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => {
                const y = padding + (chartHeight - 2 * padding) * (1 - ratio);
                const valueBytes = maxHistoryValue * ratio;
                return (
                  <g key={index} className="opacity-40">
                    <line
                      x1={padding * 2}
                      y1={y}
                      x2={chartWidth - padding}
                      y2={y}
                      stroke="#1e293b"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={padding * 1.5}
                      y={y + 4}
                      fill="#64748b"
                      fontSize="9"
                      fontFamily="var(--font-mono)"
                      textAnchor="end"
                    >
                      {formatBytes(valueBytes, 0)}
                    </text>
                  </g>
                );
              })}

              {/* Grid content and Bars plotting */}
              {historyRecord.map((record, index) => {
                const barSpacing = (chartWidth - 3.5 * padding) / historyRecord.length;
                const x = padding * 2.2 + index * barSpacing;
                
                // Actual values scaling
                const usageHeight = ((record.bytesUsed / maxHistoryValue) * (chartHeight - 2 * padding));
                const limitY = padding + (chartHeight - 2 * padding) * (1 - record.limitBytes / maxHistoryValue);
                const barWidth = Math.max(12, barSpacing * 0.4);
                
                const y = chartHeight - padding - usageHeight;
                const isOverLimit = record.bytesUsed >= record.limitBytes;

                // Color of this bar
                const barFill = isOverLimit ? 'url(#roseGradient)' : 'url(#cyanGradient)';
                const hoverCircleRadius = 5;

                return (
                  <g key={record.date} className="group cursor-pointer">
                    
                    {/* Background interactive hover trigger column */}
                    <rect
                      x={x - barSpacing/4}
                      y={padding}
                      width={barSpacing}
                      height={chartHeight - 2 * padding}
                      fill="transparent"
                      onMouseEnter={() => setHoveredHistoryIndex(index)}
                      onMouseLeave={() => setHoveredHistoryIndex(null)}
                    />

                    {/* Data Bar */}
                    <rect
                      x={x - barWidth / 2}
                      y={y}
                      width={barWidth}
                      height={Math.max(4, usageHeight)}
                      rx="3"
                      fill={barFill}
                      className="transition-all duration-300 hover:brightness-110"
                    />

                    {/* Exceeded mini badge (amber alert symbol inside SVG) at the top of bar */}
                    {isOverLimit && (
                      <circle
                        cx={x}
                        cy={y - 6}
                        r="3"
                        fill="#f43f5e"
                      />
                    )}

                    {/* Limit Line Fragment Indicator */}
                    <line
                      x1={x - barWidth}
                      y1={limitY}
                      x2={x + barWidth}
                      y2={limitY}
                      stroke="#f43f5e"
                      strokeWidth="2"
                      strokeDasharray="2 1"
                      className="opacity-70 group-hover:opacity-100 transition-opacity"
                    />

                    {/* Date X Label */}
                    <text
                      x={x}
                      y={chartHeight - 4}
                      fill="#94a3b8"
                      fontSize="9"
                      fontFamily="var(--font-mono)"
                      textAnchor="middle"
                      className="font-medium"
                    >
                      {record.date}
                    </text>
                  </g>
                );
              })}

              {/* Define dynamic color gradients for our custom SVG */}
              <defs>
                <linearGradient id="cyanGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#0891b2" stopOpacity="0.2" />
                </linearGradient>
                <linearGradient id="roseGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#be123c" stopOpacity="0.25" />
                </linearGradient>
              </defs>
            </svg>

            {/* Float values popup summary upon hovering SVG elements */}
            {hoveredHistoryIndex !== null && (
              <div 
                className="absolute bg-slate-950 border border-slate-850 p-3 rounded-lg shadow-xl text-xs z-10 font-mono text-left animate-in fade-in duration-150"
                style={{
                  left: `${Math.min((hoveredHistoryIndex / historyRecord.length) * 100 + 10, 80)}%`,
                  top: '-15px'
                }}
              >
                <div className="text-[10px] font-bold text-slate-400 capitalize mb-1">
                  Metrics for {historyRecord[hoveredHistoryIndex].date}
                </div>
                <div className="flex justify-between space-x-4">
                  <span className="text-slate-400">Total Spent:</span>
                  <span className={`font-bold ${historyRecord[hoveredHistoryIndex].bytesUsed >= historyRecord[hoveredHistoryIndex].limitBytes ? 'text-rose-400' : 'text-cyan-400'}`}>
                    {formatBytes(historyRecord[hoveredHistoryIndex].bytesUsed)}
                  </span>
                </div>
                <div className="flex justify-between space-x-4 mt-1 border-t border-slate-900 pt-1">
                  <span className="text-slate-400">Target Ceiling:</span>
                  <span className="font-bold text-slate-350 text-slate-300">
                    {formatBytes(historyRecord[hoveredHistoryIndex].limitBytes)}
                  </span>
                </div>
                <div className="flex justify-between space-x-4 mt-0.5">
                  <span className="text-slate-400">State:</span>
                  <span className={`font-bold ${historyRecord[hoveredHistoryIndex].bytesUsed >= historyRecord[hoveredHistoryIndex].limitBytes ? 'text-rose-400' : 'text-emerald-450 text-emerald-400'}`}>
                    {historyRecord[hoveredHistoryIndex].bytesUsed >= historyRecord[hoveredHistoryIndex].limitBytes ? 'EXCEEDED' : 'PASSED'}
                  </span>
                </div>
              </div>
            )}

            {/* Simple Help Info Note */}
            <div className="my-3 flex items-start gap-2 bg-slate-950/20 rounded-lg p-3 text-[11px] leading-relaxed text-slate-400 border border-slate-850">
              <Info className="w-3.5 h-3.5 text-slate-500 mt-0.5 shrink-0" />
              <span>
                Usage telemetry syncs instantly. Try activating download tasks inside the <strong>"Simulate Traffic"</strong> tool to witness active live graphs rise up past limits in real-time.
              </span>
            </div>
            
          </div>
        </div>
      </div>
    </div>
  );
}
