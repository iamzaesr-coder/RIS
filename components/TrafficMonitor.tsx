import React from 'react';
import type { Packet, PacketStatus } from '../types';
import { WifiIcon } from './icons';

const statusConfig: { [key in PacketStatus]: { color: string; text: string } } = {
    INTERCEPTED: { color: 'text-accent-green', text: 'INTERCEPTED' },
    DISCARDED_CONFIDENCE: { color: 'text-accent-yellow', text: 'LOW CONFIDENCE' },
    DISCARDED_CORRUPTED: { color: 'text-accent-red', text: 'CORRUPTED' },
    ANALYZED: { color: 'text-white/60', text: 'ANALYZED' },
};

const PacketItem: React.FC<{ packet: Packet }> = ({ packet }) => {
    const config = statusConfig[packet.status];
    return (
        <div className="flex items-center text-xs p-2 border-b border-white/5 animate-fadeIn">
            <span className={`w-1.5 h-1.5 rounded-full mr-3 flex-shrink-0 ${config.color.replace('text-', 'bg-')}`}></span>
            <span className="text-white/50 w-16">Node {packet.sourceNodeId}</span>
            <span className="text-white flex-1 truncate font-mono">{packet.payload}</span>
            <span className={`font-bold w-32 text-right ${config.color}`}>
                {config.text} {packet.confidence !== undefined ? `(${packet.confidence}%)` : ''}
            </span>
        </div>
    );
};

const GlassPanel: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => (
    <div className={`bg-glass-frost border border-glass-border rounded-2xl backdrop-blur-lg shadow-2xl shadow-black/20 ${className}`}>
        {children}
    </div>
);

export const TrafficMonitor: React.FC<{ packets: Packet[] }> = ({ packets }) => {
    return (
        <GlassPanel className="p-6 animate-fadeIn">
            <div className="flex items-center space-x-3 text-lg mb-4">
                <WifiIcon className="w-5 h-5 text-white/50"/>
                <h2 className="font-bold tracking-widest text-white/80">LIVE TRAFFIC</h2>
            </div>
            <div className="bg-black/20 p-2 rounded-lg h-48 overflow-y-auto flex flex-col-reverse border border-glass-border">
                {packets.length > 0 ? (
                    <div className="space-y-0.5">
                        {packets.map(p => <PacketItem key={p.id} packet={p} />)}
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-full text-white/40 italic text-sm">
                        Awaiting network traffic...
                    </div>
                )}
            </div>
        </GlassPanel>
    );
};