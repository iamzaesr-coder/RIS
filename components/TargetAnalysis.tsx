import React from 'react';
import type { TargetAnalysisData, ResolvedLocation } from '../types';
import { TargetIcon, UserIcon } from './icons';

interface TargetAnalysisProps {
  analysisData: TargetAnalysisData | null;
  onOpenReport: () => void;
  resolvedLocation: ResolvedLocation | null;
}

const getRiskColor = (score: number) => {
    if (score > 70) return 'text-accent-red';
    if (score > 40) return 'text-accent-yellow';
    return 'text-accent-green';
};

const GlassPanel: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => (
    <div className={`bg-glass-frost border border-glass-border rounded-2xl backdrop-blur-lg shadow-2xl shadow-black/20 ${className}`}>
        {children}
    </div>
);

export const TargetAnalysis: React.FC<TargetAnalysisProps> = ({ analysisData, onOpenReport, resolvedLocation }) => {
    
    if (!analysisData) {
        return (
             <GlassPanel className="p-6">
                <div className="flex items-center space-x-3 text-lg">
                    <TargetIcon className="w-5 h-5 text-white/50"/>
                    <h2 className="font-bold tracking-widest text-white/80">TARGET ANALYSIS</h2>
                </div>
                <div className="text-center text-white/40 italic py-10">
                    Awaiting target for analysis...
                </div>
            </GlassPanel>
        );
    }
    
    const riskColor = getRiskColor(analysisData.riskScore);

    return (
        <GlassPanel className="p-6 animate-fadeIn">
            <div className="flex items-center justify-between text-lg">
                <div className="flex items-center space-x-3">
                    <TargetIcon className="w-5 h-5 text-white/50"/>
                    <h2 className="font-bold tracking-widest text-white/80">ANALYSIS</h2>
                </div>
                 <div className="relative group text-sm">
                    <span className="text-white/50">RISK: </span>
                    <span className={`font-bold ${riskColor}`}>{analysisData.riskScore}%</span>
                 </div>
            </div>
             <div className="mt-4 bg-black/20 p-3 rounded-lg text-sm text-center border border-glass-border">
                <p className={`font-bold ${riskColor}`}>{analysisData.recommendation}</p>
            </div>
            
            <div className="mt-4 bg-black/20 p-3 rounded-lg text-sm space-y-2 border border-glass-border">
                <div className="flex justify-between items-center">
                    <span className="text-white/50 flex items-center"><UserIcon className="w-4 h-4 mr-2"/>OWNER:</span>
                    <span className="font-bold text-white truncate">{analysisData.owner}</span>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-white/50">CORRELATED IP:</span>
                    <span className="font-bold text-white font-mono">{analysisData.correlatedIp}</span>
                </div>
                {resolvedLocation && (
                    <div className="pt-2 border-t border-glass-border/50 space-y-2">
                        <div className="flex justify-between items-center">
                            <span className="text-white/50">GEO-LOCATION:</span>
                            <span className="font-bold text-white text-right truncate">{resolvedLocation.city}</span>
                        </div>
                         <div className="flex justify-between items-center">
                            <span className="text-white/50">ISP:</span>
                            <span className="font-bold text-white text-right truncate">{resolvedLocation.isp}</span>
                        </div>
                    </div>
                )}
            </div>

            <button
                onClick={onOpenReport}
                className="w-full text-center text-sm mt-4 bg-white/10 border border-glass-border text-white font-bold py-2.5 px-4 rounded-lg hover:bg-white/20 transition-all duration-300"
            >
                VIEW FULL THREAT REPORT
            </button>
        </GlassPanel>
    );
};