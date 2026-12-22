import React from 'react';
import type { AgentGlobalSettings, NotutorrAgent } from '../../../../types/agents';
import { CaIntelligenceWorkspace } from './ca-intel/CaIntelligenceWorkspace';

interface CaAgentWorkspaceProps {
  agent: NotutorrAgent;
  globalSettings: AgentGlobalSettings;
  onRefreshParent: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}

export const CaAgentWorkspace: React.FC<CaAgentWorkspaceProps> = (props) => {
  return <CaIntelligenceWorkspace {...props} />;
};
