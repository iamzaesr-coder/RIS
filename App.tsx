
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Dashboard } from './components/Dashboard';
import type { LogEntry, SimulationStatus, LogType, TargetAnalysisData, Vulnerability, Location, Packet, ResolvedLocation } from './types';
import { ChimeraLogoIcon } from './components/icons';
import { VulnerabilityReport } from './components/VulnerabilityReport';
import { GoogleGenAI, Type } from '@google/genai';

// This function simulates a call to an IP geolocation API.
const resolveIpLocation = (ip: string): Promise<ResolvedLocation> => {
    return new Promise(resolve => {
        setTimeout(() => {
            const ipHash = ip.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
            const locations = [
                { city: "San Francisco, CA", isp: "Comcast Cable", lat: 37.7749, lng: -122.4194 },
                { city: "London, UK", isp: "BT Broadband", lat: 51.5074, lng: -0.1278 },
                { city: "Tokyo, JP", isp: "NTT Communications", lat: 35.6895, lng: 139.6917 },
                { city: "Sydney, AU", isp: "Telstra Internet", lat: -33.8688, lng: 151.2093 },
                { city: "Berlin, DE", isp: "Deutsche Telekom", lat: 52.5200, lng: 13.4050 },
            ];
            const resolved = locations[ipHash % locations.length];
            
            resolve({ 
                city: resolved.city, 
                isp: resolved.isp,
                lat: resolved.lat + (Math.random() - 0.5) * 0.05,
                lng: resolved.lng + (Math.random() - 0.5) * 0.05,
            });
        }, 1200);
    });
};

const App: React.FC = () => {
  const [targetNumber, setTargetNumber] = useState<string>('');
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [status, setStatus] = useState<SimulationStatus>('disconnected');
  const [simulationSpeed, setSimulationSpeed] = useState<number>(3);
  const [confidenceThreshold, setConfidenceThreshold] = useState<number>(3);
  const simulationInterval = useRef<number | null>(null);
  const locationInterval = useRef<number | null>(null);
  const [analysisData, setAnalysisData] = useState<TargetAnalysisData | null>(null);
  const [isAnalysisWindowOpen, setIsAnalysisWindowOpen] = useState(false);
  const [lastLogType, setLastLogType] = useState<LogType | null>(null);
  const [highlightedNode, setHighlightedNode] = useState<number | null>(null);
  const [eventTrigger, setEventTrigger] = useState(0);
  const [lastInterceptedCode, setLastInterceptedCode] = useState<string | null>(null);
  const [packetsScanned, setPacketsScanned] = useState(0);
  const [potentialOtps, setPotentialOtps] = useState(0);
  const [successfulIntercepts, setSuccessfulIntercepts] = useState(0);
  const [trafficPackets, setTrafficPackets] = useState<Packet[]>([]);
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  const [resolvedLocation, setResolvedLocation] = useState<ResolvedLocation | null>(null);

  const mockBanks = ["Aura Bank", "Helios Credit", "Nova Financial", "Vertex Trust", "Zenith Bank"];
  const mockServices = ["Login", "Wire Transfer", "New Payee", "Profile Update", "Premium Access"];
  const mockJunk = ["AUTH_PING", "KEEPALIVE", "DATA_FRAG::1a2b", "SYNC_REQ", "ENCR_HEADER"];
  
  const addLog = useCallback((message: string, type: LogType, nodeId?: number) => {
    const newLog: LogEntry = {
      id: Date.now() + Math.random(),
      timestamp: new Date(),
      message,
      type,
      nodeId,
    };
    setLogs(prev => [newLog, ...prev.slice(0, 99)]);
    if (type === 'success' || type === 'analysis' || type === 'paywall_bypass') {
      setLastLogType(type);
      setHighlightedNode(nodeId ?? null);
      setEventTrigger(c => c + 1);
    }
  }, []);

  const clearLogs = useCallback(() => {
    setLogs([]);
  }, []);

  const logNodeInteraction = useCallback((nodeId: number) => {
    addLog(`Operator interaction with node #${nodeId}. Manual probe initiated.`, 'interaction');
  }, [addLog]);

  const analyzeTarget = useCallback(async () => {
      if (!targetNumber || !/^\+?[0-9\s-]{10,15}$/.test(targetNumber)) {
        addLog("Invalid target identifier.", 'error');
        return;
      }
      addLog(`Analyzing identifier via Gemini Pro: ${targetNumber}...`, 'system');
      setStatus('connecting');
      setAnalysisData(null);
      setResolvedLocation(null);

      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
        const response = await ai.models.generateContent({
            model: "gemini-2.5-pro",
            contents: `Analyze phone number "${targetNumber}" for OTP interception vulnerabilities. Generate a detailed, fictional threat assessment. Focus on financial 2FA, including new vectors like "Channel Jacking" (hijacking the entire SMS/data channel) and "Paywall Jacking" (using an OTP to bypass a service paywall). Return a single JSON object, no markdown. The risk score must be 0-100. Invent a carrier, numberType, country, correlatedIp, and owner ID. Provide actionable countermeasures.`,
            config: {
                thinkingConfig: { thinkingBudget: 32768 },
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        carrier: { type: Type.STRING },
                        numberType: { type: Type.STRING },
                        country: { type: Type.STRING },
                        riskScore: { type: Type.INTEGER },
                        vulnerabilities: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { name: { type: Type.STRING }, severity: { type: Type.STRING }, description: { type: Type.STRING } }, required: ['name', 'severity', 'description']}},
                        recommendation: { type: Type.STRING },
                        threatVectors: { type: Type.ARRAY, items: { type: Type.STRING } },
                        countermeasures: { type: Type.ARRAY, items: { type: Type.STRING } },
                        correlatedIp: { type: Type.STRING },
                        owner: { type: Type.STRING },
                    },
                },
            },
        });

        const jsonText = response.text.trim();
        const analysisResult = JSON.parse(jsonText);
        
        addLog(`Resolving location for IP: ${analysisResult.correlatedIp}...`, 'system');
        const resolved = await resolveIpLocation(analysisResult.correlatedIp);
        setResolvedLocation(resolved);
        addLog(`IP resolved: ${resolved.city} via ${resolved.isp}.`, 'info');

        const initialLocation = { lat: resolved.lat, lng: resolved.lng };
        const fullAnalysisData: TargetAnalysisData = { ...analysisResult, initialLocation };

        setAnalysisData(fullAnalysisData);
        setCurrentLocation(initialLocation);
        addLog(`Gemini analysis complete. Risk score: ${fullAnalysisData.riskScore}%. View report for details.`, 'info');
        
      } catch (error) {
          console.error("ZORG-Ω: Gemini analysis failed.", error);
          addLog(`Analysis failed: ${(error as Error).message}.`, 'error');
      } finally {
          setStatus('disconnected');
      }
  }, [targetNumber, addLog]);


  const startSimulation = useCallback(() => {
    setPacketsScanned(0);
    setPotentialOtps(0);
    setSuccessfulIntercepts(0);
    setTrafficPackets([]);
    setLastInterceptedCode(null);
    setStatus('connecting');
    addLog(`Initiating connection: ${targetNumber}`, 'system');

    setTimeout(() => {
      setStatus('monitoring');
      addLog("Secure channel established. Monitoring data packets...", 'info');
      addLog(`Tracking correlated IP: ${analysisData?.correlatedIp}`, 'system');

      locationInterval.current = window.setInterval(() => {
        setCurrentLocation(prev => prev ? { lat: prev.lat + (Math.random() - 0.5) * 0.0005, lng: prev.lng + (Math.random() - 0.5) * 0.0005 } : null);
      }, 1500);

      const speeds = [8000, 6000, 4000, 2000, 1000];
      const interval = speeds[simulationSpeed - 1];
      const thresholdValue = (confidenceThreshold - 1) * 25;
      const otpRegex = /(\d{6})/;

      simulationInterval.current = window.setInterval(() => {
        setPacketsScanned(prev => prev + 1);
        if (Math.random() > 0.6) {
          const sourceNodeId = Math.floor(Math.random() * 8) + 1;
          const bank = mockBanks[Math.floor(Math.random() * mockBanks.length)];
          const service = mockServices[Math.floor(Math.random() * mockServices.length)];
          const isOtpMessage = Math.random() > 0.3;
          let potentialMessage = '';
          
          const newPacket: Partial<Packet> = { id: Date.now() + Math.random(), timestamp: Date.now(), sourceNodeId };

          if (isOtpMessage) {
            potentialMessage = `[${bank}] Your code for ${service} is: ${Math.floor(100000 + Math.random() * 900000)}.`;
          } else {
            potentialMessage = `Type: ${mockJunk[Math.floor(Math.random() * mockJunk.length)]} | ID: 0x${Math.random().toString(16).substr(2, 8)}`;
          }
          
          const match = potentialMessage.match(otpRegex);
          const confidenceScore = Math.floor(Math.random() * 101);

          if (match && match[1]) {
            setPotentialOtps(prev => prev + 1);
            const interceptedCode = match[1];
            newPacket.packetType = 'OTP';
            newPacket.payload = interceptedCode;
            newPacket.confidence = confidenceScore;
            
            if (confidenceScore >= thresholdValue) {
                addLog(`[Node ${sourceNodeId}] High-confidence OTP [${interceptedCode}] captured for ${service} @ ${bank}. Confidence: ${confidenceScore}%. Validating...`, 'success', sourceNodeId);
                setLastInterceptedCode(interceptedCode);
                setSuccessfulIntercepts(prev => prev + 1);
                newPacket.status = 'INTERCEPTED';

                setTimeout(() => {
                    if (Math.random() > 0.05) {
                        addLog(`[VALIDATION] OTP [${interceptedCode}] confirmed with ${bank}. Authentication successful.`, 'success');
                        if (service === "Premium Access" && Math.random() > 0.5) {
                            addLog(`[EXPLOIT] Paywall Bypassed for ${bank} ${service} using OTP [${interceptedCode}].`, 'paywall_bypass', sourceNodeId);
                        }
                    } else {
                        addLog(`[VALIDATION] OTP [${interceptedCode}] rejected by ${bank}. Code invalid/expired.`, 'error');
                    }
                }, 1000);
            } else {
                addLog(`[Node ${sourceNodeId}] [Confidence: ${confidenceScore}% < ${thresholdValue}%] Low-confidence OTP detected, discarded.`, 'analysis', sourceNodeId);
                newPacket.status = 'DISCARDED_CONFIDENCE';
            }
          } else {
            addLog(`[Node ${sourceNodeId}] Analyzed non-OTP data packet.`, 'analysis', sourceNodeId);
            newPacket.packetType = 'DATA';
            newPacket.payload = potentialMessage.split('|')[0].trim();
            newPacket.status = 'ANALYZED';
          }
          setTrafficPackets(prev => [newPacket as Packet, ...prev.slice(0, 49)]);
        }
      }, interval);
    }, 2000);
  }, [addLog, simulationSpeed, confidenceThreshold, targetNumber, analysisData]);

  const stopSimulation = useCallback(() => {
    if (simulationInterval.current) clearInterval(simulationInterval.current);
    if (locationInterval.current) clearInterval(locationInterval.current);
    simulationInterval.current = null;
    locationInterval.current = null;
    setStatus('disconnected');
    setAnalysisData(null);
    setCurrentLocation(null);
    setResolvedLocation(null);
    setTargetNumber('');
    setLastInterceptedCode(null);
    addLog("Connection terminated by operator.", 'system');
  }, [addLog]);

  useEffect(() => {
    return () => {
      if (simulationInterval.current) clearInterval(simulationInterval.current);
      if (locationInterval.current) clearInterval(locationInterval.current);
    };
  }, []);

  return (
    <>
      <div className="min-h-screen font-sans p-4 sm:p-6 lg:p-8 flex flex-col text-sm">
        <header className="w-full max-w-7xl mx-auto flex items-center justify-between pb-4">
          <div className="flex items-center space-x-3">
            <ChimeraLogoIcon className="w-8 h-8 text-accent-cyan"/>
            <h1 className="text-xl md:text-2xl font-bold text-white tracking-wider">
              CHIMERA
            </h1>
          </div>
          <div className="text-xs text-white/40 hidden md:block tracking-widest">
            REAL-TIME INTELLIGENCE SUITE
          </div>
        </header>
        <main className="flex-grow w-full max-w-7xl mx-auto mt-6">
          <Dashboard
            targetNumber={targetNumber} setTargetNumber={setTargetNumber}
            logs={logs} status={status}
            onStart={startSimulation} onStop={stopSimulation} onAnalyzeTarget={analyzeTarget}
            analysisData={analysisData} onOpenAnalysisWindow={() => setIsAnalysisWindowOpen(true)}
            simulationSpeed={simulationSpeed} setSimulationSpeed={setSimulationSpeed}
            confidenceThreshold={confidenceThreshold} setConfidenceThreshold={setConfidenceThreshold}
            onClearLogs={clearLogs} lastLogType={lastLogType} eventTrigger={eventTrigger}
            onNodeInteraction={logNodeInteraction} highlightedNode={highlightedNode}
            packetsScanned={packetsScanned} potentialOtps={potentialOtps} successfulIntercepts={successfulIntercepts}
            currentLocation={currentLocation} resolvedLocation={resolvedLocation}
            trafficPackets={trafficPackets} lastInterceptedCode={lastInterceptedCode}
          />
        </main>
      </div>
      {isAnalysisWindowOpen && analysisData && (
        <VulnerabilityReport 
          analysisData={analysisData}
          targetNumber={targetNumber}
          onClose={() => setIsAnalysisWindowOpen(false)}
// Fix: Pass the resolvedLocation prop to VulnerabilityReport.
          resolvedLocation={resolvedLocation}
        />
      )}
    </>
  );
};

export default App;
