import React from 'react';
import type { SimulationStatus, TargetAnalysisData, Location, ResolvedLocation } from '../types';
import { LocationMarkerIcon, UserIcon } from './icons';
import { MapDisplay } from './MapDisplay';

const GlassPanel: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => (
    <div className={`bg-glass-frost border border-glass-border rounded-2xl backdrop-blur-lg shadow-2xl shadow-black/20 ${className}`}>
        {children}
    </div>
);

export const LocationTracker: React.FC<{
    status: SimulationStatus;
    analysisData: TargetAnalysisData | null;
    currentLocation: Location | null;
    resolvedLocation: ResolvedLocation | null;
}> = ({ status, analysisData, currentLocation, resolvedLocation }) => {
// Fix: Ensure isTracking is always a boolean value.
    const isTracking = !!(status === 'monitoring' && currentLocation);

    return (
        <GlassPanel className="p-6 animate-fadeIn">
            <div className="flex items-center space-x-3 text-lg">
                <LocationMarkerIcon className="w-5 h-5 text-white/50"/>
                <h2 className="font-bold tracking-widest text-white/80">GEO-TELEMETRY</h2>
            </div>

            {analysisData && (
                <div className="my-4">
                    <MapDisplay 
                        location={currentLocation} 
                        initialLocation={analysisData.initialLocation}
                        isTracking={isTracking}
                    />
                </div>
            )}

            <div className="bg-black/20 p-3 rounded-lg text-sm space-y-2 border border-glass-border">
                <div className="flex justify-between items-center">
                    <span className="text-white/50">STATUS:</span>
                    {isTracking ? (
                         <span className="font-bold text-accent-green animate-pulse">SIGNAL LOCK: ACTIVE</span>
                    ) : (
                        <span className="font-bold text-white/50">NO SIGNAL</span>
                    )}
                </div>
                {isTracking && currentLocation && (
                    <div className="font-mono text-center bg-black/20 p-2 rounded">
                        <p className="text-white/50 text-xs">LAST PING COORDINATES</p>
                        <p className="text-accent-cyan">{currentLocation.lat.toFixed(6)}, {currentLocation.lng.toFixed(6)}</p>
                    </div>
                )}
            </div>
        </GlassPanel>
    );
};
