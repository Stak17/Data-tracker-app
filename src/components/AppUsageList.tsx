/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Youtube, 
  Instagram, 
  Globe, 
  Gamepad2, 
  Music, 
  MessageSquare, 
  Cpu, 
  Filter, 
  TrendingUp, 
  ShieldAlert, 
  Lock, 
  Unlock,
  Play,
  PlayCircle
} from 'lucide-react';
import { AppDataUsage, SimActivity } from '../types';
import { formatBytes } from '../utils';

interface AppUsageListProps {
  appUsageList: AppDataUsage[];
  onToggleBackgroundRestricted: (id: string) => void;
  onLaunchSimForApp: (appId: string) => void;
  isSimulating: boolean;
  currentSimId: string | undefined;
}

type CategoryFilter = 'All' | 'Streaming' | 'Social' | 'Web & Utilities' | 'Gaming' | 'System';

export default function AppUsageList({
  appUsageList,
  onToggleBackgroundRestricted,
  onLaunchSimForApp,
  isSimulating,
  currentSimId,
}: AppUsageListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('All');

  // Helper to map Lucide Icons
  const renderAppIcon = (iconName: string) => {
    switch (iconName) {
      case 'Youtube':
        return <Youtube className="w-5 h-5 text-rose-500" />;
      case 'Instagram':
        return <Instagram className="w-5 h-5 text-purple-400" />;
      case 'Globe':
        return <Globe className="w-5 h-5 text-sky-400" />;
      case 'Gamepad2':
        return <Gamepad2 className="w-5 h-5 text-emerald-400" />;
      case 'Music':
        return <Music className="w-5 h-5 text-pink-400" />;
      case 'MessageSquare':
        return <MessageSquare className="w-5 h-5 text-blue-400" />;
      case 'Cpu':
        return <Cpu className="w-5 h-5 text-amber-500" />;
      default:
        return <Globe className="w-5 h-5 text-slate-400" />;
    }
  };

  // Find max bytes for relative styling progress bars
  const maxBytes = useMemo(() => {
    return Math.max(...appUsageList.map(a => a.bytesUsed), 1);
  }, [appUsageList]);

  // Total data combined
  const totalCombinedBytes = useMemo(() => {
    return appUsageList.reduce((acc, current) => acc + current.bytesUsed, 0);
  }, [appUsageList]);

  // Filter application nodes
  const filteredApps = useMemo(() => {
    return appUsageList.filter(app => {
      const matchSearch = app.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          app.category.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCategory = activeCategory === 'All' || app.category === activeCategory;
      return matchSearch && matchCategory;
    });
  }, [appUsageList, searchTerm, activeCategory]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Main List */}
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
            <div>
              <h3 className="text-sm uppercase tracking-wider font-bold text-slate-350 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-cyan-400" />
                <span>Cellular Consumption by Application</span>
              </h3>
              <p className="text-xs text-slate-400">Detailed overview of background and foreground network consumption</p>
            </div>
          </div>

          {/* Search/Filter Controls BAR */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-slate-950 p-2.5 rounded-xl border border-slate-850">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search app or category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-slate-900 text-slate-200 text-xs border border-slate-800 rounded-lg pl-9 pr-4 py-2 w-full focus:outline-none focus:border-cyan-500/70 transition-colors font-medium"
              />
            </div>

            {/* Category Select Filters Filter */}
            <div className="flex flex-wrap gap-1.5 overflow-x-auto">
              {(['All', 'Streaming', 'Social', 'Web & Utilities', 'Gaming', 'System'] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`text-[10px] uppercase font-mono px-3 py-1.5 rounded-xl border transition-colors cursor-pointer whitespace-nowrap ${
                    activeCategory === cat
                      ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-bold'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-850 font-bold'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Apps Table Row Cards */}
          <div className="space-y-3.5 max-h-[550px] overflow-y-auto pr-1">
            {filteredApps.length === 0 ? (
              <div className="text-center py-12 bg-slate-950/20 border border-slate-850 rounded-xl space-y-2">
                <Filter className="w-8 h-8 text-slate-600 mx-auto" />
                <h4 className="text-xs font-bold text-slate-400">No Applications Match Filter</h4>
                <p className="text-[11px] text-slate-500">Try modifying your query or selecting another category.</p>
              </div>
            ) : (
              filteredApps.map((app) => {
                const ratioPercent = (app.bytesUsed / maxBytes) * 100;
                const totalPercent = totalCombinedBytes > 0 ? (app.bytesUsed / totalCombinedBytes) * 100 : 0;
                const isThrottled = app.isBackgroundRestricted;
                const isTargetSimulating = isSimulating && currentSimId === app.id;

                return (
                  <div
                    key={app.id}
                    className={`p-4 border rounded-2xl flex flex-col space-y-3 transition-colors ${
                      isTargetSimulating
                        ? 'bg-cyan-950/10 border-cyan-500/50 shadow-[0_0_12px_rgba(6,182,212,0.1)]'
                        : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex space-x-3">
                        <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-400 shrink-0">
                          {renderAppIcon(app.iconName)}
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <h4 className="text-sm font-bold text-white leading-none">{app.name}</h4>
                            <span className="text-[9px] font-bold font-mono bg-slate-900 border border-slate-800 text-slate-400 px-1.5 py-0.5 rounded uppercase font-semibold">
                              {app.category}
                            </span>
                          </div>
                          <span className="text-xs font-mono text-slate-400 inline-block mt-1">
                            {formatBytes(app.bytesUsed)}
                            <span className="text-[10px] text-slate-500 ml-1 font-semibold">
                              ({totalPercent.toFixed(1)}% of total cellular spend)
                            </span>
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        {/* Simulate workflow shortcut */}
                        <button
                          onClick={() => onLaunchSimForApp(app.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center space-x-1.5 border transition-all cursor-pointer ${
                            isTargetSimulating 
                              ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-bold hover:bg-cyan-400' 
                              : 'bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white'
                          }`}
                          title="Simulate Active App Traffic"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span className="hidden sm:inline text-[10.5px]">Sim Traffic</span>
                        </button>

                        {/* Toggle background restrict constraint */}
                        <button
                          onClick={() => onToggleBackgroundRestricted(app.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center space-x-1.5 cursor-pointer ${
                            isThrottled
                              ? 'bg-amber-950/20 border-amber-900/45 text-amber-400 hover:bg-amber-950/35'
                              : 'bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200'
                          }`}
                          title={isThrottled ? 'Cellular restricted in background' : 'Background cellular active'}
                        >
                          {isThrottled ? (
                            <>
                              <Lock className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline text-[10.5px] font-bold">Restricted</span>
                            </>
                          ) : (
                            <>
                              <Unlock className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline text-[10.5px]">Unrestricted</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Proportional SVG Line bar */}
                    <div className="space-y-1">
                      <div className="w-full bg-slate-900 border border-slate-850 h-2 rounded-full overflow-hidden relative">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            isThrottled ? 'bg-amber-500' : 'bg-cyan-400'
                          }`}
                          style={{ width: `${ratioPercent}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[9.5px] text-slate-500 font-mono">
                        <span>Background Limit Status: {isThrottled ? 'THROTTLED/RESTRICTED' : 'STANDARD SYNC'}</span>
                        <span>Relative consumption vs top scorer: {ratioPercent.toFixed(0)}%</span>
                      </div>
                    </div>

                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Analytics Statistics Card */}
        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between">
          <div className="space-y-5">
            <div>
              <h3 className="text-sm uppercase tracking-wider font-bold text-slate-350">Consumption Overview</h3>
              <p className="text-xs text-slate-400">Analysis of service category aggregates.</p>
            </div>

            {/* Quick mini grid of category statistics */}
            <div className="space-y-4 pt-1">
              {['Streaming', 'Social', 'Web & Utilities', 'Gaming', 'System'].map((cat) => {
                const catApps = appUsageList.filter(a => a.category === cat);
                const catBytes = catApps.reduce((sum, a) => sum + a.bytesUsed, 0);
                const catPct = totalCombinedBytes > 0 ? (catBytes / totalCombinedBytes) * 100 : 0;
                
                return (
                  <div key={cat} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-slate-300 font-bold">{cat.toUpperCase()}</span>
                      <span className="text-slate-400">
                        {formatBytes(catBytes, 1)} ({catPct.toFixed(0)}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-950 border border-slate-850 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-cyan-500 h-full rounded-full" 
                        style={{ width: `${catPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Simulated background restriction explanation card */}
            <div className="bg-cyan-950/10 border border-cyan-900/40 p-4 rounded-2xl flex items-start space-x-3">
              <ShieldAlert className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div className="text-[11px] text-slate-300 leading-relaxed font-sans space-y-1">
                <strong className="font-bold text-white block uppercase text-[10px] tracking-wide">Background Block:</strong>
                <span>
                  Enabling <strong>"Restricted"</strong> simulates standard iOS & Android background cellular lock policies. In practice, our traffic simulator will restrict network calls generated on behalf of this specific category app by <strong>80%</strong>. Use this parameter toggle to save data and stay under alert warning quotas!
                </span>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-4 mt-6 text-center text-[10px] font-mono text-slate-500">
            TELEMETRY SHIELD ACTIVE
          </div>
        </div>

      </div>
    </div>
  );
}
