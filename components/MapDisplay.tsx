import React, { useState, useRef } from 'react';
import type { Location } from '../types';

interface MapDisplayProps {
  location: Location | null;
  initialLocation: Location | null;
  isTracking: boolean;
}

const projectToMap = (lat: number, lng: number, initialLat: number, initialLng: number) => {
    const mapWidth = 200;
    const mapHeight = 150;
    const zoomFactor = 2000;
    const dLat = lat - initialLat;
    const dLng = lng - initialLng;
    let x = mapWidth / 2 + dLng * zoomFactor;
    let y = mapHeight / 2 - dLat * zoomFactor;
    x = Math.max(10, Math.min(mapWidth - 10, x));
    y = Math.max(10, Math.min(mapHeight - 10, y));
    return { x, y };
};

export const MapDisplay: React.FC<MapDisplayProps> = ({ location, initialLocation, isTracking }) => {
    const [viewBox, setViewBox] = useState({ x: 0, y: 0, width: 200, height: 150 });
    const [isPanning, setIsPanning] = useState(false);
    const [panStart, setPanStart] = useState({ x: 0, y: 0 });
    const svgRef = useRef<SVGSVGElement>(null);
    
    const markerPosition = location && initialLocation ? projectToMap(location.lat, location.lng, initialLocation.lat, initialLocation.lng) : null;
    
    const handleZoom = (e: React.MouseEvent, zoomFactor: number) => {
        if (!svgRef.current) return;
        const pt = svgRef.current.createSVGPoint();
        pt.x = e.clientX;
        pt.y = e.clientY;
        const clickPoint = pt.matrixTransform(svgRef.current.getScreenCTM()?.inverse());
        const { width: currentWidth, height: currentHeight } = viewBox;
        const newWidth = currentWidth * zoomFactor;
        const newHeight = currentHeight * zoomFactor;
        if (newWidth < 50 || newWidth > 800) return;
        const newX = clickPoint.x - (clickPoint.x - viewBox.x) * zoomFactor;
        const newY = clickPoint.y - (clickPoint.y - viewBox.y) * zoomFactor;
        setViewBox({ x: newX, y: newY, width: newWidth, height: newHeight });
    };

    const handleWheelZoom = (e: React.WheelEvent) => {
        e.preventDefault();
        handleZoom(e, e.deltaY > 0 ? 1.1 : 0.9);
    };

    const handleMouseDown = (e: React.MouseEvent) => {
        if (e.button !== 0) return;
        setIsPanning(true);
        setPanStart({ x: e.clientX, y: e.clientY });
        (e.currentTarget as SVGSVGElement).style.cursor = 'grabbing';
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isPanning || !svgRef.current) return;
        const dx = e.clientX - panStart.x;
        const dy = e.clientY - panStart.y;
        const scaleX = viewBox.width / svgRef.current.clientWidth;
        const scaleY = viewBox.height / svgRef.current.clientHeight;
        setViewBox(prev => ({ ...prev, x: prev.x - dx * scaleX, y: prev.y - dy * scaleY }));
        setPanStart({ x: e.clientX, y: e.clientY });
    };

    const handleMouseUpOrLeave = (e: React.MouseEvent) => {
        if (isPanning) {
            setIsPanning(false);
            (e.currentTarget as SVGSVGElement).style.cursor = 'grab';
        }
    };
    
    const handleMapClick = (e: React.MouseEvent) => handleZoom(e, 0.8);
    const handleContextMenu = (e: React.MouseEvent) => { e.preventDefault(); handleZoom(e, 1.25); };
    const resetView = (e: React.MouseEvent) => { e.stopPropagation(); setViewBox({ x: 0, y: 0, width: 200, height: 150 }); };
    
    return (
        <div className="bg-black/20 rounded-lg p-2 border border-glass-border relative select-none">
            <svg ref={svgRef} viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}`}
                className="w-full h-auto" style={{ cursor: 'grab' }} aria-hidden="true"
                onClick={handleMapClick} onContextMenu={handleContextMenu} onWheel={handleWheelZoom}
                onMouseDown={handleMouseDown} onMouseMove={handleMouseMove} onMouseUp={handleMouseUpOrLeave} onMouseLeave={handleMouseUpOrLeave}>
                
                <defs>
                    <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(0, 240, 255, 0.1)" strokeWidth="0.5"/></pattern>
                    <filter id="mapGlow"><feGaussianBlur stdDeviation="1" result="coloredBlur"/><feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
                </defs>
                <rect width="200" height="150" fill="url(#grid)" />

                {markerPosition && (
                    <g style={{ transformOrigin: `${markerPosition.x}px ${markerPosition.y}px`, filter: 'url(#mapGlow)' }}>
                        <circle cx={markerPosition.x} cy={markerPosition.y} r="8" fill="rgba(255, 77, 77, 0.5)" className="animate-map-ping" />
                        <circle cx={markerPosition.x} cy={markerPosition.y} r="3" fill="#FF4D4D" stroke="#fff" strokeWidth="0.5" />
                    </g>
                )}
                 <text x={viewBox.x + 5} y={viewBox.y + viewBox.height - 5} className="text-[8px] font-mono fill-white/20" style={{ pointerEvents: 'none' }}>GEO-GRID</text>
            </svg>
            {isTracking && (
                <div className="absolute top-3 left-3 flex items-center space-x-2 text-xs font-bold text-accent-red bg-glass-dark/70 px-2 py-1 rounded pointer-events-none">
                    <span className="w-2 h-2 bg-current rounded-full animate-pulse"></span><span>LIVE</span>
                </div>
            )}
             <div className="absolute bottom-3 left-3 text-[10px] bg-glass-dark/70 text-white/50 px-2 py-1 rounded pointer-events-none">
                CLICK/WHEEL: ZOOM / DRAG: PAN
            </div>
            <button onClick={resetView} className="absolute bottom-3 right-3 text-[10px] bg-glass-dark/70 text-white/50 px-2 py-1 rounded border border-glass-border hover:bg-white/20 hover:text-white transition-colors"
                aria-label="Reset map view">RESET
            </button>
        </div>
    );
};