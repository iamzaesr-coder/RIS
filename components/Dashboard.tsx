import React from 'react';
import type { LogEntry, SimulationStatus, LogType, TargetAnalysisData, Location, Packet, ResolvedLocation } from '../types';
import { LogItem } from './LogItem';
import { PowerIcon, TrashIcon, TargetIcon, ActivityIcon, TerminalIcon } from './icons';
import { NetworkVisualizer } from './NetworkVisualizer';
import { TargetAnalysis } from './TargetAnalysis';
import { LocationTracker } from './LocationTracker';
import { TrafficMonitor } from './TrafficMonitor';

interface DashboardProps {
  targetNumber: string;
  setTargetNumber: (value: string) => void;
  logs: LogEntry[];
  status: SimulationStatus;
  onStart: () => void;
  onStop: () => void;
  onAnalyzeTarget: () => void;
  analysisData: TargetAnalysisData | null;
  onOpenAnalysisWindow: () => void;
  simulationSpeed: number;
  setSimulationSpeed: (value: number) => void;
  confidenceThreshold: number;
  setConfidenceThreshold: (value: number) => void;
  onClearLogs: () => void;
  lastLogType: LogType | null;
  eventTrigger: number;
  onNodeInteraction: (nodeId: number) => void;
  highlightedNode: number | null;
  packetsScanned: number;
  potentialOtps: number;
  successfulIntercepts: number;
  currentLocation: Location | null;
  resolvedLocation: ResolvedLocation | null;
  trafficPackets: Packet[];
  lastInterceptedCode: string | null;
}

const statusConfig = {
    disconnected: { text: "STANDBY", color: "text-white/50" },
    connecting: { text: "CONNECTING...", color: "text-accent-yellow" },
    monitoring: { text: "LIVE", color: "text-accent-green" },
    error: { text: "ERROR", color: "text-accent-red" },
};

const speedLabels: { [key: number]: string } = { 1: 'Stealth', 2: 'Slow', 3: 'Normal', 4: 'Aggressive', 5: 'Blitz' };
const confidenceLabels: { [key: number]: string } = { 1: 'Loose (≥0%)', 2: 'Balanced (≥25%)', 3: 'Strict (≥50%)', 4: 'Secure (≥75%)', 5: 'Max (100%)' };

const GlassPanel: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => (
    <div className={`bg-glass-frost border border-glass-border rounded-2xl backdrop-blur-lg shadow-2xl shadow-black/20 ${className}`}>
        {children}
    </div>
);

export const Dashboard: React.FC<DashboardProps> = (props) => {
    const { status, targetNumber, setTargetNumber, onAnalyzeTarget, analysisData, onStart, onStop, simulationSpeed, setSimulationSpeed, confidenceThreshold, setConfidenceThreshold } = props;
    const currentStatus = statusConfig[status];
    const isRunning = status === 'connecting' || status === 'monitoring';
    const isAnalyzing = status === 'connecting' && !analysisData;
    const isValidTarget = /^\+?[0-9\s-]{10,15}$/.test(targetNumber);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 h-full">
      {/* Left Column */}
      <div className="lg:col-span-2 flex flex-col gap-6">
        <GlassPanel className="p-6 flex flex-col">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3 text-lg">
                  <ActivityIcon className="w-5 h-5 text-white/50"/>
                  <h2 className="font-bold tracking-widest text-white/80">TACTICAL OVERVIEW</h2>
              </div>
              <div className="flex items-center space-x-2 text-xs">
                <span className={`w-2 h-2 rounded-full ${isRunning ? 'bg-accent-green animate-pulse' : 'bg-white/50'}`}></span>
                <span className={`${currentStatus.color} font-bold`}>{currentStatus.text}</span>
              </div>
            </div>

            <div className="mt-4">
              <input
                type="text"
                value={targetNumber}
                onChange={(e) => setTargetNumber(e.target.value)}
                placeholder="Enter Target Identifier"
                disabled={status !== 'disconnected'}
                className="w-full bg-black/20 border border-glass-border rounded-lg px-4 py-3 text-white placeholder-white/30 focus:ring-2 focus:ring-accent-cyan focus:outline-none transition disabled:opacity-50"
              />
            </div>
             <div className="mt-6 space-y-6">
                 <div>
                    <label className="block text-xs font-medium text-white/50 mb-2">
                        OPERATION TEMPO: <span className="text-accent-cyan font-bold">{speedLabels[simulationSpeed]}</span>
                    </label>
                    <input type="range" min="1" max="5" step="1" value={simulationSpeed} onChange={(e) => setSimulationSpeed(Number(e.target.value))} disabled={status !== 'disconnected'}
                        className="w-full h-2 bg-black/20 rounded-lg appearance-none cursor-pointer disabled:opacity-50 accent-accent-cyan" />
                </div>
                <div>
                    <label className="block text-xs font-medium text-white/50 mb-2">
                        CONFIDENCE THRESHOLD: <span className="text-accent-cyan font-bold">{confidenceLabels[confidenceThreshold]}</span>
                    </label>
                    <input type="range" min="1" max="5" step="1" value={confidenceThreshold} onChange={(e) => setConfidenceThreshold(Number(e.target.value))} disabled={status !== 'disconnected'}
                        className="w-full h-2 bg-black/20 rounded-lg appearance-none cursor-pointer disabled:opacity-50 accent-accent-cyan" />
                </div>
            </div>
             <div className="mt-auto pt-6">
                {status === 'disconnected' ? (
                    analysisData ? (
                        <button onClick={onStart} className="w-full flex items-center justify-center space-x-2 bg-accent-cyan text-glass-dark font-bold py-3 px-4 rounded-lg hover:bg-white transition-transform duration-200 hover:scale-105 shadow-lg shadow-accent-cyan/20">
                            <PowerIcon className="w-5 h-5"/><span>ENGAGE</span>
                        </button>
                    ) : (
                        <button onClick={onAnalyzeTarget} disabled={!isValidTarget || isAnalyzing} className="w-full flex items-center justify-center space-x-2 bg-white/80 text-glass-dark font-bold py-3 px-4 rounded-lg hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-transform duration-200 hover:scale-105">
                            <TargetIcon className="w-5 h-5"/><span>{ isAnalyzing ? 'ANALYZING...' : 'ANALYZE' }</span>
                        </button>
                    )
                ) : (
                    <button onClick={onStop} className="w-full flex items-center justify-center space-x-2 bg-accent-red text-white font-bold py-3 px-4 rounded-lg hover:bg-red-400 transition-transform duration-200 hover:scale-105 shadow-lg shadow-accent-red/20">
                        <PowerIcon className="w-5 h-5"/><span>DISENGAGE</span>
                    </button>
                )}
            </div>
        </GlassPanel>

        {status === 'disconnected' && (
// Fix: Pass resolvedLocation to TargetAnalysis component.
          <TargetAnalysis analysisData={props.analysisData} onOpenReport={props.onOpenAnalysisWindow} resolvedLocation={props.resolvedLocation} />
        )}
        
        {isRunning && (
            <>
                <LocationTracker status={status} analysisData={props.analysisData} currentLocation={props.currentLocation} resolvedLocation={props.resolvedLocation} />
                <TrafficMonitor packets={props.trafficPackets} />
            </>
        )}
      </div>

      {/* Right Column */}
      <div className="lg:col-span-3 flex flex-col gap-6">
        <NetworkVisualizer 
          status={status} lastLogType={props.lastLogType} eventTrigger={props.eventTrigger}
          onNodeClick={props.onNodeInteraction} highlightedNode={props.highlightedNode}
          lastInterceptedCode={props.lastInterceptedCode}
        />
        <GlassPanel className="p-6 flex flex-col flex-grow">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3 text-lg">
                  <TerminalIcon className="w-5 h-5 text-white/50"/>
                  <h2 className="font-bold tracking-widest text-white/80">LIVE FEED</h2>
              </div>
              <button onClick={props.onClearLogs} disabled={props.logs.length === 0}
                  className="flex items-center space-x-2 text-xs text-white/40 hover:text-accent-red disabled:hover:text-white/40 disabled:opacity-50 transition-colors">
                  <TrashIcon className="w-4 h-4"/><span>CLEAR</span>
              </button>
            </div>
            <div className="bg-black/20 p-2 rounded-lg flex-grow h-64 overflow-y-auto border border-glass-border">
              <div className="flex flex-col-reverse">
                {props.logs.length > 0 ? props.logs.map(log => <LogItem key={log.id} log={log} />)
                : <div className="text-center text-white/40 italic py-10">Awaiting engagement...</div>}
              </div>
            </div>
        </GlassPanel>
      </div>
    </div>
  );
};
