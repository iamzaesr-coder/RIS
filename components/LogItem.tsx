
import React from 'react';
import type { LogEntry } from '../types';
import { InfoIcon, CheckCircleIcon, XCircleIcon, CogIcon, ChipIcon, HandClickIcon, KeyIcon, LinkBreakIcon } from './icons';

interface LogItemProps {
  log: LogEntry;
}

const logTypeConfig = {
  info: { color: 'text-blue-400', icon: <InfoIcon className="w-4 h-4 mr-3 flex-shrink-0" /> },
  success: { color: 'text-accent-green', icon: <CheckCircleIcon className="w-4 h-4 mr-3 flex-shrink-0" /> },
  error: { color: 'text-accent-red', icon: <XCircleIcon className="w-4 h-4 mr-3 flex-shrink-0" /> },
  system: { color: 'text-accent-yellow', icon: <CogIcon className="w-4 h-4 mr-3 flex-shrink-0" /> },
  analysis: { color: 'text-white/60', icon: <ChipIcon className="w-4 h-4 mr-3 flex-shrink-0" /> },
  interaction: { color: 'text-purple-400', icon: <HandClickIcon className="w-4 h-4 mr-3 flex-shrink-0" /> },
  paywall_bypass: { color: 'text-accent-yellow', icon: <KeyIcon className="w-4 h-4 mr-3 flex-shrink-0" /> },
  channel_jack: { color: 'text-accent-red', icon: <LinkBreakIcon className="w-4 h-4 mr-3 flex-shrink-0" /> },
};

export const LogItem: React.FC<LogItemProps> = ({ log }) => {
  const config = logTypeConfig[log.type] || logTypeConfig.info;

  return (
    <div className={`animate-fadeIn flex items-start text-xs p-2.5 border-b border-white/5 ${config.color}`}>
      {config.icon}
      <div className="flex-grow">
        <span className="font-bold mr-3 text-white/40">
            {log.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
        </span>
        <span className="break-words text-white/90">{log.message}</span>
      </div>
    </div>
  );
};