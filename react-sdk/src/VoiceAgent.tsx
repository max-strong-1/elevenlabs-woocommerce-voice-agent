/**
 * Voice Agent Component
 * Main React component that integrates ElevenLabs Conversational AI
 */

import React, { useEffect, useState } from 'react';
import { useConversation } from '@elevenlabs/react';
import { config } from './config';
import { clientTools } from './clientTools';

export interface VoiceAgentProps {
  agentId?: string;
  onReady?: () => void;
  onError?: (error: Error) => void;
}

export const VoiceAgent: React.FC<VoiceAgentProps> = ({
  agentId = config.elevenlabs.agentId,
  onReady,
  onError,
}) => {
  const [isReady, setIsReady] = useState(false);
  const [status, setStatus] = useState<string>('disconnected');

  // Initialize ElevenLabs conversation with client tools
  const conversation = useConversation({
    // Client tools - these run directly in the browser
    clientTools,

    // Event handlers
    onStatusChange: (newStatus) => {
      console.log('[ElevenLabs] Status:', newStatus);
      setStatus(newStatus);
    },

    onError: (error) => {
      console.error('[ElevenLabs] Error:', error);
      if (onError) onError(error);
    },

    onMessage: (message) => {
      console.log('[ElevenLabs] Message:', message);
    },

    onModeChange: (mode) => {
      console.log('[ElevenLabs] Mode:', mode);
    },

    onDebug: (debug) => {
      if (process.env.NODE_ENV === 'development') {
        console.log('[ElevenLabs] Debug:', debug);
      }
    },
  });

  useEffect(() => {
    if (!isReady) {
      setIsReady(true);
      if (onReady) onReady();
    }
  }, [isReady, onReady]);

  // No UI - the ElevenLabs SDK handles the widget automatically
  // You can add custom UI elements here if needed
  return (
    <div className="elevenlabs-voice-agent">
      {/* Debug panel - only show in development */}
      {process.env.NODE_ENV === 'development' && (
        <div
          style={{
            position: 'fixed',
            bottom: '80px',
            right: '20px',
            background: 'rgba(0,0,0,0.8)',
            color: 'white',
            padding: '10px',
            borderRadius: '4px',
            fontSize: '12px',
            zIndex: 9999,
          }}
        >
          <div>Status: {status}</div>
          <div>Agent ID: {agentId}</div>
        </div>
      )}
    </div>
  );
};

export default VoiceAgent;
