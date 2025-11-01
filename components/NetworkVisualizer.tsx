import React, { useState, useEffect, useMemo } from 'react';
import type { SimulationStatus, LogType, NodeStatus, NodeData } from '../types';
import { FilterIcon, ClockIcon, DataPacketIcon, WarningIcon } from './icons';

interface NetworkVisualizerProps {
  status: SimulationStatus;
  lastLogType: LogType | null;
  eventTrigger: number;
  onNodeClick: (nodeId: number) => void;
  highlightedNode: number | null;
  lastInterceptedCode: string | null;
}

const flashConfig = {
    success: 'animate-flash-success',
    analysis: 'animate-flash-analysis',
    paywall_bypass: 'animate-flash-success',
};

const nodeStatusColors: { [key in NodeStatus]: string } = {
    active: 'text-accent-green',
    idle: 'text-white/40',
    compromised: 'text-accent-red',
};

const initialNodeLayout = [
    { id: 0, cx: 50, cy: 50 },
    { id: 1, cx: 50, cy: 10 }, { id: 2, cx: 90, cy: 50 }, { id: 3, cx: 50, cy: 90 }, { id: 4, cx: 10, cy: 50 },
    { id: 5, cx: 25, cy: 25 }, { id: 6, cx: 75, cy: 25 }, { id: 7, cx: 75, cy: 75 }, { id: 8, cx: 25, cy: 75 }
];

const GlassPanel: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => (
    <div className={`bg-glass-frost border border-glass-border rounded-2xl backdrop-blur-lg shadow-2xl shadow-black/20 ${className}`}>
        {children}
    </div>
);

export const NetworkVisualizer: React.FC<NetworkVisualizerProps> = ({ status, lastLogType, eventTrigger, onNodeClick, highlightedNode, lastInterceptedCode }) => {
    const [flashClass, setFlashClass] = useState('');
    const [clickedNodeId, setClickedNodeId] = useState<number | null>(null);
    const [activeHighlightNode, setActiveHighlightNode] = useState<number | null>(null);
    const [hoveredLinkIndex, setHoveredLinkIndex] = useState<number | null>(null);
    const [nodes, setNodes] = useState<NodeData[]>([]);
    const [activeFilters, setActiveFilters] = useState<Set<NodeStatus>>(new Set(['active', 'idle', 'compromised']));
    const [validationState, setValidationState] = useState<{ code: string; step: number; checksum: number; } | null>(null);

    useEffect(() => {
        const nodeStatuses: NodeStatus[] = ['active', 'idle', 'compromised'];
        const initialNodes = initialNodeLayout.map(node => ({
            ...node,
            status: node.id === 0 ? 'active' : nodeStatuses[Math.floor(Math.random() * nodeStatuses.length)]
        }));
        setNodes(initialNodes);
    }, []);

    const linkVulnerabilityData = useMemo(() => [
        { protocol: 'GSM', latency: '68ms', vulnerability: 'Weak Cipher Suite', dataType: 'SMS' },
        { protocol: 'SS7', latency: '110ms', vulnerability: 'IMSI Catcher', dataType: 'USSD' },
        { protocol: 'VoIP', latency: '45ms', vulnerability: 'SIP Eavesdropping', dataType: 'VoLTE Handshake' },
        { protocol: 'LTE', latency: '32ms', vulnerability: 'Diameter Exploit', dataType: 'MMS Fragment' },
        { protocol: 'GSM', latency: '75ms', vulnerability: 'SMS Spoofing', dataType: 'Control Channel' },
        { protocol: 'SS7', latency: '125ms', vulnerability: 'Location Tracking', dataType: 'HLR/VLR Query' },
        { protocol: '5G-NR', latency: '15ms', vulnerability: 'Resource Hijacking', dataType: 'Signaling Packet' },
        { protocol: 'LTE-M', latency: '90ms', vulnerability: 'Replay Attack Vector', dataType: 'IoT Telemetry' },
    ], []);

    useEffect(() => {
        if (eventTrigger > 0 && lastLogType) {
            const animationClass = flashConfig[lastLogType as keyof typeof flashConfig];
            if (animationClass) {
                setFlashClass(animationClass);
                setTimeout(() => setFlashClass(''), 500);
            }
            if (highlightedNode !== null) {
                setActiveHighlightNode(highlightedNode);
                setTimeout(() => setActiveHighlightNode(null), 700);
            }
            if ((lastLogType === 'success' || lastLogType === 'paywall_bypass') && lastInterceptedCode && /^\d{6}$/.test(lastInterceptedCode)) {
                const checksum = lastInterceptedCode.split('').reduce((acc, char) => acc + parseInt(char, 10), 0) % 10;
                setValidationState({ code: lastInterceptedCode, step: 0, checksum });

                const validationSteps = lastInterceptedCode.length + 2;
                for (let i = 1; i <= validationSteps; i++) {
                    setTimeout(() => setValidationState(prev => (prev ? { ...prev, step: i } : null)), i * 300);
                }
                setTimeout(() => setValidationState(null), (validationSteps + 2) * 300);
            }
        }
    }, [eventTrigger, lastLogType, highlightedNode, lastInterceptedCode]);
    
    const handleNodeClick = (nodeId: number) => {
        if (clickedNodeId === nodeId) return;
        onNodeClick(nodeId);
        setClickedNodeId(nodeId);
        setTimeout(() => setClickedNodeId(null), 500);
    };
    
    const handleFilterChange = (status: NodeStatus) => {
        setActiveFilters(prev => {
            const newFilters = new Set(prev);
            newFilters.has(status) ? newFilters.delete(status) : newFilters.add(status);
            return newFilters;
        });
    };
    
    const visiblePeripheralNodes = nodes.slice(1).filter(node => activeFilters.has(node.status));
    const centralNode = nodes[0];

    return (
        <GlassPanel className="w-full aspect-square p-4 relative overflow-hidden">
            <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
                <defs>
                    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
                        <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
                    </filter>
                </defs>

                <g className="text-white/20">
                    {visiblePeripheralNodes.map((node) => (
                        <g key={`link-group-${node.id}`} onMouseEnter={() => setHoveredLinkIndex(node.id - 1)} onMouseLeave={() => setHoveredLinkIndex(null)} className="cursor-pointer">
                            <path d={`M${node.cx},${node.cy} L${centralNode.cx},${centralNode.cy}`} stroke="currentColor" strokeWidth="0.5" strokeDasharray={status === 'monitoring' ? "2 8" : "none"} className={status === 'monitoring' ? 'animate-connection-flow' : ''}/>
                            <path d={`M${node.cx},${node.cy} L${centralNode.cx},${centralNode.cy}`} stroke="transparent" strokeWidth="5"/>
                        </g>
                    ))}
                </g>

                 {validationState && (
                    <g className="font-mono pointer-events-none" style={{ filter: 'url(#glow)' }}>
                        <rect x="25" y="5" width="50" height="40" rx="2" className="fill-glass-dark/80 stroke-accent-cyan/50"/>
                        <text x="50" y="16" textAnchor="middle" className="fill-white/50 text-[4px] tracking-widest">PACKET VALIDATION</text>
                        <text x="50" y="28" textAnchor="middle" className="fill-white text-[7px] tracking-[2px]">
                            {Array.from(validationState.code).map((digit, i) => (
                                <tspan key={i} className={`transition-opacity duration-200 ${validationState.step > i ? 'opacity-100' : 'opacity-20'}`}>{digit}</tspan>
                            ))}
                        </text>
                        <text x="50" y="38" textAnchor="middle" className={`text-[5px] transition-opacity duration-200 ${validationState.step > 6 ? 'opacity-100' : 'opacity-0'}`}>
                            <tspan className="fill-white/50">CHECKSUM: {validationState.checksum} - </tspan>
                            <tspan className="font-bold fill-accent-green tracking-wider">{validationState.step > 7 ? 'VALID' : '...'}</tspan>
                        </text>
                    </g>
                 )}

                <g style={{ filter: 'url(#glow)' }}>
                    {centralNode && <circle cx={centralNode.cx} cy={centralNode.cy} r={6} className={`text-accent-cyan ${flashClass} ${status === 'monitoring' ? 'animate-central-node-pulse' : ''} ${clickedNodeId === centralNode.id ? 'animate-flash-click' : ''} cursor-pointer`} stroke="currentColor" strokeWidth={1.5} fill="rgba(0, 240, 255, 0.2)" onClick={() => handleNodeClick(centralNode.id)}/>}
                    {visiblePeripheralNodes.map((node) => <circle key={`node-${node.id}`} cx={node.cx} cy={node.cy} r={4} className={`${nodeStatusColors[node.status]} ${status === 'monitoring' ? 'animate-node-pulse' : ''} ${clickedNodeId === node.id ? 'animate-flash-click' : ''} ${activeHighlightNode === node.id ? 'animate-flash-highlight' : ''} cursor-pointer`} fill={`${nodeStatusColors[node.status].replace('text-','bg-')}/20`} onClick={() => handleNodeClick(node.id)}/>)}
                </g>
            </svg>

            <div className="absolute top-4 right-4 z-10">
                <div className="group relative">
                    <FilterIcon className="w-5 h-5 text-white/50 cursor-pointer group-hover:text-accent-cyan"/>
                    <div className="absolute top-full right-0 mt-2 p-3 bg-glass-dark/90 border border-glass-border rounded-lg space-y-2 opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto transition-opacity shadow-lg backdrop-blur-sm">
                        <h4 className="text-xs font-bold tracking-widest border-b border-glass-border pb-1 mb-2">FILTER NODES</h4>
                        {(['active', 'idle', 'compromised'] as NodeStatus[]).map(s => (
                            <label key={s} className="flex items-center space-x-2 text-xs cursor-pointer">
                                <input type="checkbox" checked={activeFilters.has(s)} onChange={() => handleFilterChange(s)} className="appearance-none w-3 h-3 border-2 border-white/30 rounded-sm bg-black/20 checked:bg-accent-cyan" />
                                <span className={`${nodeStatusColors[s]} capitalize`}>{s}</span>
                            </label>
                        ))}
                    </div>
                </div>
            </div>

            {hoveredLinkIndex !== null && (
                <div className="absolute p-3 text-xs bg-glass-dark/90 text-white rounded-lg border border-glass-border z-10 pointer-events-none animate-fadeIn shadow-lg shadow-accent-cyan/10 w-48 backdrop-blur-sm"
                    style={{ left: `${(initialNodeLayout[hoveredLinkIndex + 1].cx + centralNode.cx) / 2}%`, top: `${(initialNodeLayout[hoveredLinkIndex + 1].cy + centralNode.cy) / 2}%`, transform: 'translate(-50%, -50%)' }}>
                    <p className="font-bold text-accent-cyan border-b border-glass-border pb-1 mb-2">Link Telemetry (Node {hoveredLinkIndex + 1})</p>
                    <div className="space-y-1.5">
                        <div className="flex items-center space-x-2"><DataPacketIcon className="w-3.5 h-3.5 text-white/50 flex-shrink-0" /><span className="truncate">{linkVulnerabilityData[hoveredLinkIndex].protocol} ({linkVulnerabilityData[hoveredLinkIndex].dataType})</span></div>
                        <div className="flex items-center space-x-2"><ClockIcon className="w-3.5 h-3.5 text-white/50 flex-shrink-0" /><span>{linkVulnerabilityData[hoveredLinkIndex].latency}</span></div>
                        <div className="flex items-start space-x-2"><WarningIcon className="w-3.5 h-3.5 text-accent-red flex-shrink-0 mt-0.5" /><span className="text-accent-red">{linkVulnerabilityData[hoveredLinkIndex].vulnerability}</span></div>
                    </div>
                </div>
            )}
        </GlassPanel>
    );
};