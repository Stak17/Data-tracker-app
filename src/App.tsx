/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Radio, 
  Activity, 
  Bell, 
  Settings, 
  Database, 
  Cpu, 
  Wifi, 
  Smartphone, 
  TrendingUp, 
  BellRing, 
  TriangleAlert, 
  RotateCcw,
  Zap,
  CheckCircle,
  Clock
} from 'lucide-react';

import { AppDataUsage, AlertSetting, TriggeredAlert, UsageHistoryRecord, SimActivity } from './types';
import { formatBytes, formatSpeed, playChime, getInitialAppUsage, getHistoryData } from './utils';

import Dashboard from './components/Dashboard';
import Simulator from './components/Simulator';
import AlertsPanel from './components/AlertsPanel';
import AppUsageList from './components/AppUsageList';

type TabType = 'dashboard' | 'simulator' | 'apps' | 'alerts';

export default function App() {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');

  // Network Configuration
  const [carrierName, setCarrierName] = useState<string>(() => {
    return localStorage.getItem('carrierName') || 'MTN Uganda';
  });
  const [networkType, setNetworkType] = useState<'5G' | '4G LTE' | '3G'>(() => {
    return (localStorage.getItem('networkType') as '5G' | '4G LTE' | '3G') || '5G';
  });

  // Cellular Usage State (Base defaults to ~1.82 GB to make mock feel realistic right away)
  const [totalBytesToday, setTotalBytesToday] = useState<number>(() => {
    const stored = localStorage.getItem('totalBytesToday');
    return stored ? Number(stored) : 1024 * 1024 * 1024 * 1.82; // 1.82 GB init
  });

  // Limit Allowance configurations
  const [alertSetting, setAlertSetting] = useState<AlertSetting>(() => {
    const stored = localStorage.getItem('alertSetting');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        // Fallback below
      }
    }
    return {
      dailyLimitMB: 2000, // 2 GB standard limit
      warningPercent: 80, // Warning chime at 80%
      criticalPercent: 95, // Urgent warning red glow at 95%
      vibrateEnabled: true,
      alertSoundEnabled: true,
      autoThrottleOnLimit: true, // Throttling simulation active
      resetCycleHour: 0,
    };
  });

  // App Specific Usage List State
  const [appUsageList, setAppUsageList] = useState<AppDataUsage[]>(() => {
    const stored = localStorage.getItem('appUsageList');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        // Fallback
      }
    }
    return getInitialAppUsage();
  });

  // History State
  const [historyRecord, setHistoryRecord] = useState<UsageHistoryRecord[]>(() => {
    const stored = localStorage.getItem('historyRecord');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {}
    }
    return getHistoryData(7, alertSetting.dailyLimitMB);
  });

  // Traffic simulation states
  const [currentActivity, setCurrentActivity] = useState<SimActivity | null>(null);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [simSpeedMultiplier, setSimSpeedMultiplier] = useState<number>(1);
  const [accumulatedSessionBytes, setAccumulatedSessionBytes] = useState<number>(0);
  const [dataSaverEnabled, setDataSaverEnabled] = useState<boolean>(() => {
    return localStorage.getItem('dataSaverEnabled') === 'true';
  });

  // Exceeded Notifications Logging state
  const [triggeredAlerts, setTriggeredAlerts] = useState<TriggeredAlert[]>(() => {
    const stored = localStorage.getItem('triggeredAlerts');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {}
    }
    return [];
  });

  // Local Storage Synchronizer loops
  useEffect(() => {
    localStorage.setItem('totalBytesToday', totalBytesToday.toString());
  }, [totalBytesToday]);

  useEffect(() => {
    localStorage.setItem('alertSetting', JSON.stringify(alertSetting));
  }, [alertSetting]);

  useEffect(() => {
    localStorage.setItem('appUsageList', JSON.stringify(appUsageList));
  }, [appUsageList]);

  useEffect(() => {
    localStorage.setItem('historyRecord', JSON.stringify(historyRecord));
  }, [historyRecord]);

  useEffect(() => {
    localStorage.setItem('triggeredAlerts', JSON.stringify(triggeredAlerts));
  }, [triggeredAlerts]);

  useEffect(() => {
    localStorage.setItem('carrierName', carrierName);
  }, [carrierName]);

  useEffect(() => {
    localStorage.setItem('networkType', networkType);
  }, [networkType]);

  useEffect(() => {
    localStorage.setItem('dataSaverEnabled', dataSaverEnabled.toString());
  }, [dataSaverEnabled]);

  // Derived limits calculations
  const limitBytes = alertSetting.dailyLimitMB * 1024 * 1024;
  const rawPctUsed = (totalBytesToday / limitBytes) * 100;

  // Active Live Speed calculation (Bps)
  const activeSpeedBps = useMemo(() => {
    if (!isSimulating || !currentActivity) return 0;
    
    // Check if background restricted
    const associatedApp = appUsageList.find(a => {
      // Find app by category or custom rules
      if (currentActivity.id === 'hd_video' && a.id === 'youtube') return true;
      if (currentActivity.id === 'social_scroll' && a.id === 'tiktok') return true;
      if (currentActivity.id === 'web_surf' && a.id === 'chrome') return true;
      if (currentActivity.id === 'hifi_music' && a.id === 'spotify') return true;
      if (currentActivity.id === 'co_op_game' && a.id === 'pubg') return true;
      if (currentActivity.id === 'sys_patch' && a.id === 'sysupdate') return true;
      return false;
    });

    const baseDown = currentActivity.downloadSpeedBps;
    const baseUp = currentActivity.uploadSpeedBps;
    let multiplier = simSpeedMultiplier;

    if (dataSaverEnabled) {
      multiplier = Math.min(multiplier, 0.5);
    }

    // Apply 80% background restriction throttle down if flagged
    if (associatedApp?.isBackgroundRestricted) {
      multiplier *= 0.2;
    }

    // Apply auto-throttling limit restrictions
    if (alertSetting.autoThrottleOnLimit && totalBytesToday >= limitBytes) {
      const throttledBps = 64 * 1024 / 8; // Crawls to 64 Kbps (8 KBps)
      return throttledBps;
    }

    return (baseDown + baseUp) * multiplier;
  }, [isSimulating, currentActivity, simSpeedMultiplier, appUsageList, totalBytesToday, limitBytes, alertSetting.autoThrottleOnLimit, dataSaverEnabled]);

  // Handler to clear all system state data
  const handleResetTelemetryMetrics = () => {
    if (window.confirm('Do you want to reset all data trackers to base levels? This will reset usage metrics to 0 B.')) {
      setTotalBytesToday(0);
      setAccumulatedSessionBytes(0);
      setIsSimulating(false);
      setCurrentActivity(null);
      setTriggeredAlerts([]);
      
      const revertedApps = appUsageList.map(a => ({ ...a, bytesUsed: 0 }));
      setAppUsageList(revertedApps);

      if (alertSetting.alertSoundEnabled) {
        playChime('success');
      }
    }
  };

  // Trigger alert constructor helper
  const triggerQuotaAlert = useCallback((type: 'warning' | 'critical', percentVal: number) => {
    // Check if we already logged this specific alert today in triggeredAlerts state
    const alertId = `alert-${type}-${new Date().toDateString().replace(/ /g, '-')}`;
    
    let shouldPlay = false;
    setTriggeredAlerts(prev => {
      const exists = prev.some(a => a.id === alertId);
      if (exists) {
        return prev;
      }
      
      shouldPlay = true;
      const newAlert: TriggeredAlert = {
        id: alertId,
        timestamp: new Date().toISOString(),
        type: type,
        title: type === 'critical' ? 'CRITICAL LIMIT SURPASSED 🚨' : 'WARNING CAP REACHED ⚠️',
        message: type === 'critical' 
          ? `Urgent: Dynamic cellular traffic has reached ${percentVal.toFixed(0)}% of your daily allowance quota of ${alertSetting.dailyLimitMB} MB.`
          : `Note: Dynamic cellular traffic has reached ${percentVal.toFixed(0)}% of your daily allowance quota of ${alertSetting.dailyLimitMB} MB.`,
        usageBytes: totalBytesToday,
        limitBytes: limitBytes,
        isRead: false
      };
      
      return [newAlert, ...prev];
    });

    if (shouldPlay && alertSetting.alertSoundEnabled) {
      playChime(type);
    }
  }, [alertSetting, totalBytesToday, limitBytes]);

  // Check limits and alerts rules periodically (upon totalBytes changes)
  useEffect(() => {
    if (rawPctUsed >= alertSetting.criticalPercent) {
      triggerQuotaAlert('critical', alertSetting.criticalPercent);
    } else if (rawPctUsed >= alertSetting.warningPercent) {
      triggerQuotaAlert('warning', alertSetting.warningPercent);
    }
  }, [totalBytesToday, rawPctUsed, alertSetting.criticalPercent, alertSetting.warningPercent, triggerQuotaAlert]);

  // Main interactive Simulator Interval loop (runs 1Hz ticking)
  useEffect(() => {
    let interval: any = null;
    
    if (isSimulating && currentActivity) {
      interval = setInterval(() => {
        // Calculate incremental byte step
        const deltaSpeedBps = activeSpeedBps; // total down + upload rate Bps
        
        if (deltaSpeedBps > 0) {
          // Add to overall today cellular total
          setTotalBytesToday(prev => prev + deltaSpeedBps);
          // Add to active console statistics
          setAccumulatedSessionBytes(prev => prev + deltaSpeedBps);

          // Attribute bytes to the correct application in listing
          setAppUsageList(prevList => {
            return prevList.map(app => {
              const isMatch = (
                (currentActivity.id === 'hd_video' && app.id === 'youtube') ||
                (currentActivity.id === 'social_scroll' && app.id === 'tiktok') ||
                (currentActivity.id === 'web_surf' && app.id === 'chrome') ||
                (currentActivity.id === 'hifi_music' && app.id === 'spotify') ||
                (currentActivity.id === 'co_op_game' && app.id === 'pubg') ||
                (currentActivity.id === 'sys_patch' && app.id === 'sysupdate')
              );
              
              if (isMatch) {
                return {
                  ...app,
                  bytesUsed: app.bytesUsed + deltaSpeedBps
                };
              }
              return app;
            });
          });
        }
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isSimulating, currentActivity, activeSpeedBps]);

  // Handle application specific background limitations toggles
  const handleToggleBackgroundRestricted = (appId: string) => {
    setAppUsageList(prev => prev.map(a => {
      if (a.id === appId) {
        return { ...a, isBackgroundRestricted: !a.isBackgroundRestricted };
      }
      return a;
    }));
  };

  // Launch Sim trigger direct from App Usage row
  const handleLaunchSimForApp = (appId: string) => {
    // Map appId to corresponding activity object
    let activityId = 'web_surf';
    if (appId === 'youtube') activityId = 'hd_video';
    else if (appId === 'tiktok' || appId === 'instagram') activityId = 'social_scroll';
    else if (appId === 'chrome') activityId = 'web_surf';
    else if (appId === 'spotify') activityId = 'hifi_music';
    else if (appId === 'pubg') activityId = 'co_op_game';
    else if (appId === 'sysupdate') activityId = 'sys_patch';

    // Find custom simulator activities
    const list: SimActivity[] = [
      {
        id: 'hd_video',
        name: 'HD Video Streaming',
        category: 'Streaming',
        downloadSpeedBps: 1024 * 1024 * 3.2,
        uploadSpeedBps: 1024 * 85,
        label: '4K/1080p Video streams (YouTube, Netflix, Twitch)',
        iconName: 'Video',
      },
      {
        id: 'social_scroll',
        name: 'Social Media Scrolling',
        category: 'Social',
        downloadSpeedBps: 1024 * 1024 * 1.8,
        uploadSpeedBps: 1024 * 280,
        label: 'Autoplay short vertical feeds (TikTok, Reels, Stories)',
        iconName: 'Flame',
      },
      {
        id: 'web_surf',
        name: 'Active Web Browsing',
        category: 'Web & Utilities',
        downloadSpeedBps: 1024 * 380,
        uploadSpeedBps: 1024 * 45,
        label: 'Reading wikis, checking email, online stores',
        iconName: 'Globe',
      },
      {
        id: 'hifi_music',
        name: 'Lossless Audio Stream',
        category: 'Streaming',
        downloadSpeedBps: 1024 * 210,
        uploadSpeedBps: 1024 * 12,
        label: 'High fidelity audio streams, podcasts, vocals',
        iconName: 'Music',
      },
      {
        id: 'co_op_game',
        name: 'Online Co-op Gaming',
        category: 'Gaming',
        downloadSpeedBps: 1024 * 120,
        uploadSpeedBps: 1024 * 90,
        label: 'Competitive latency sensitive multiplayer packages',
        iconName: 'Gamepad',
      },
      {
        id: 'sys_patch',
        name: 'OS Security Patch Downloader',
        category: 'System',
        downloadSpeedBps: 1024 * 1024 * 8.5,
        uploadSpeedBps: 1024 * 150,
        label: 'OTA updates, critical operating system updates',
        iconName: 'Cpu',
      },
    ];

    const targetActivity = list.find(a => a.id === activityId);
    if (targetActivity) {
      setCurrentActivity(targetActivity);
      setIsSimulating(true);
      setActiveTab('simulator');
      
      if (alertSetting.alertSoundEnabled) {
        playChime('success');
      }
    }
  };

  // Individual Alert dismiss handler
  const handleDismissAlert = (id: string) => {
    setTriggeredAlerts(prev => prev.filter(a => a.id !== id));
  };

  // Clear all alert records
  const handleClearAllAlerts = () => {
    setTriggeredAlerts([]);
  };

  // Quick helper to map current tab node
  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard
            totalBytesToday={totalBytesToday}
            limitBytes={limitBytes}
            alertSetting={alertSetting}
            appUsageList={appUsageList}
            historyRecord={historyRecord}
            activeSpeedBps={activeSpeedBps}
            networkType={networkType}
            setNetworkType={setNetworkType}
            carrierName={carrierName}
            setCarrierName={setCarrierName}
            dataSaverEnabled={dataSaverEnabled}
            setDataSaverEnabled={setDataSaverEnabled}
          />
        );
      case 'simulator':
        return (
          <Simulator
            currentActivity={currentActivity}
            setCurrentActivity={setCurrentActivity}
            isSimulating={isSimulating}
            setIsSimulating={setIsSimulating}
            simSpeedMultiplier={simSpeedMultiplier}
            setSimSpeedMultiplier={setSimSpeedMultiplier}
            accumulatedSessionBytes={accumulatedSessionBytes}
            dataSaverEnabled={dataSaverEnabled}
          />
        );
      case 'apps':
        return (
          <AppUsageList
            appUsageList={appUsageList}
            onToggleBackgroundRestricted={handleToggleBackgroundRestricted}
            onLaunchSimForApp={handleLaunchSimForApp}
            isSimulating={isSimulating}
            currentSimId={currentActivity?.id === 'hd_video' ? 'youtube' : currentActivity?.id === 'social_scroll' ? 'tiktok' : currentActivity?.id === 'web_surf' ? 'chrome' : currentActivity?.id === 'hifi_music' ? 'spotify' : currentActivity?.id === 'co_op_game' ? 'pubg' : currentActivity?.id === 'sys_patch' ? 'sysupdate' : undefined}
          />
        );
      case 'alerts':
        return (
          <AlertsPanel
            alertSetting={alertSetting}
            setAlertSetting={setAlertSetting}
            triggeredAlerts={triggeredAlerts}
            onDismissAlert={handleDismissAlert}
            onClearAllAlerts={handleClearAllAlerts}
            totalBytesToday={totalBytesToday}
          />
        );
    }
  };

  // Custom visual indicator badge count
  const unreadAlertsCount = triggeredAlerts.length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between">
      
      {/* Top Banner Carrier / Navigation Hub */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-5">
          
          {/* Logo Brand Title (Sleek Interface Customization Style) */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-cyan-500 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Radio className="w-5 h-5 text-slate-950 animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white uppercase">DATAFLOW PRO</h1>
              <p className="text-[10px] text-slate-400 font-medium tracking-widest uppercase">CELLULAR TELEMETRY • ACTIVE</p>
            </div>
          </div>

          {/* Connected Carrier Status Indicators */}
          <div className="flex items-center space-x-4">
            
            {/* Real-time ticker indicator stats - Ultra Wideband indicator theme */}
            <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-full">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-[10px] sm:text-xs font-mono text-slate-300 uppercase tracking-wider">
                {carrierName} ({networkType})
              </span>
            </div>

            {/* Global telemetry reset */}
            <button
              onClick={handleResetTelemetryMetrics}
              className="p-2 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white rounded-full border border-slate-800 transition-colors flex items-center justify-center cursor-pointer text-xs gap-1.5 px-3"
              title="Reset today's cellular data tracking usage to baseline"
            >
              <RotateCcw className="w-3.5 h-3.5 text-cyan-500" />
              <span className="text-[11px] font-bold">Reset</span>
            </button>

          </div>
        </div>
      </header>

      {/* Main Body Layout content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        
        {/* Navigation Core Tabs Bar */}
        <div className="flex border-b border-slate-900 pb-px">
          <div className="flex w-full overflow-x-auto scrollbar-none gap-2">
            {[
              { id: 'dashboard', label: 'Usage Overview', icon: Database },
              { id: 'simulator', label: 'Data Simulator', icon: Cpu, isBadge: isSimulating },
              { id: 'apps', label: 'App Metrics', icon: Smartphone },
              { id: 'alerts', label: 'Allowance & Alerts', icon: Bell, badgeCount: unreadAlertsCount },
            ].map((tab) => {
              const TabIcon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as TabType)}
                  className={`flex items-center space-x-2.5 px-4.5 py-3.5 text-xs font-bold font-sans border-b-2 transition-all relative whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'border-cyan-500 text-cyan-400 bg-cyan-500/5'
                      : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/30'
                  }`}
                >
                  <TabIcon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
                  <span>{tab.label}</span>
                  
                  {/* Alert bubble count indicator */}
                  {tab.badgeCount !== undefined && tab.badgeCount > 0 && (
                    <span className="ml-1 px-1.5 py-0.5 rounded-full text-[9px] font-mono leading-none bg-rose-500 text-white font-extrabold animate-bounce">
                      {tab.badgeCount}
                    </span>
                  )}

                  {/* Dynamic active simulate glow dots */}
                  {tab.isBadge && (
                    <span className="w-2 h-2 rounded-full bg-emerald-505 bg-emerald-400 inline-block animate-ping ml-1"></span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab content placeholder router */}
        <div id="tab-outlet-box" className="animate-in fade-in slide-in-from-bottom-3 duration-200">
          {renderTabContent()}
        </div>

      </main>

      {/* Mini sticky alert task bar if traffic simulation runs as background feed */}
      {isSimulating && currentActivity && (
        <div className="fixed bottom-4 right-4 bg-slate-950/95 border border-cyan-500/40 p-3.5 rounded-2xl shadow-2xl z-40 max-w-sm flex items-center justify-between space-x-4 animate-in slide-in-from-bottom-5 duration-300 backdrop-blur-md">
          <div className="flex items-center space-x-3">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping shrink-0" />
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Simulation running</p>
              <p className="text-xs font-bold text-white mt-1">{currentActivity.name}</p>
              <p className="text-[10.5px] text-cyan-400 font-mono font-medium mt-0.5">
                Speed: {formatSpeed(activeSpeedBps)}
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsSimulating(false)}
            className="p-1 px-2.5 bg-rose-950 hover:bg-rose-900 border border-rose-850 text-rose-300 font-bold rounded-lg text-xs transition-all cursor-pointer"
          >
            Stop
          </button>
        </div>
      )}

      {/* Footer system details */}
      <footer className="border-t border-slate-900 py-6 mt-12 bg-slate-950/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-500">
          <p>© 2026 Data Usage Tracker. Running in Sandboxed Mobile Emulation Mode.</p>
          <div className="flex items-center space-x-4">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> Live Telemetry Active
            </span>
            <span>Version SF-4.8</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
