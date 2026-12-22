export type AiMessageAppearance = 'modern' | 'compact' | 'bordered';

export type AiPlanKey = 'Free' | 'Basic' | 'Pro' | 'Premium';

export interface AiAppearanceSettings {
  primaryAccentColor: string;
  messageStyle: AiMessageAppearance;
  inputVisible: boolean;
  copyButtonVisible: boolean;
  historyVisible: boolean;
}

export interface AiPageSettings {
  id: string;
  pageTitle: string;
  subtitle: string;
  inputPlaceholder: string;
  welcomeHeading: string;
  welcomeDescription: string;
  isEnabled: boolean;
  showNewChatButton: boolean;
  conversationHistoryEnabled: boolean;
  showCopyButton: boolean;
  appearanceSettings: AiAppearanceSettings;
  updatedAt: string;
}

export interface AiLanguageSettings {
  primaryLanguage: 'English' | 'Hindi' | 'Bilingual';
  allowBilingualTerms: boolean;
  toneNote: string;
}

export interface AiAnswerFormatSettings {
  upscInstructions: string;
  answerStructure: string;
  responseLength: 'concise' | 'balanced' | 'detailed';
  academicAccuracyInstructions: string;
  currentAffairsInstructions: string;
  prelimsFormat: string;
  mainsFormat: string;
}

export interface AiModelConfiguration {
  provider: 'gemini' | 'curated-fallback';
  modelName: string;
  fallbackModel: string;
  temperature: number;
  maxOutputTokens: number;
  streamingEnabled: boolean;
  requestTimeoutSeconds: number;
  rateLimitPerMinute: number;
}

export interface AiPlanLimitRule {
  enabled: boolean;
  dailyQuestions: number;
  monthlyQuestions: number;
  maxInputLength: number;
  maxResponseLength: number;
  rateLimitPerMinute: number;
}

export interface AiUsageLimits {
  globalMaxInputLength: number;
  globalMaxResponseLength: number;
  plans: Record<AiPlanKey, AiPlanLimitRule>;
}

export interface AiServiceControls {
  aiServiceEnabled: boolean;
  streamingEnabled: boolean;
  conversationHistoryEnabled: boolean;
  followUpEnabled: boolean;
  copyResponseEnabled: boolean;
  maintenanceMessage: string;
  serviceUnavailableMessage: string;
}

export interface AiSystemSettings {
  id: string;
  systemPrompt: string;
  responseStyle: string;
  languageSettings: AiLanguageSettings;
  answerFormat: AiAnswerFormatSettings;
  modelConfiguration: AiModelConfiguration;
  usageLimits: AiUsageLimits;
  serviceControls: AiServiceControls;
  updatedAt: string;
}

export interface AiRuntimeConfig {
  pageSettings: AiPageSettings;
  serviceControls: AiServiceControls;
  usageStatus: {
    plan: AiPlanKey;
    planEnabled: boolean;
    dailyLimit: number;
    monthlyLimit: number;
    usedToday: number;
    usedThisMonth: number;
    maxInputLength: number;
    allowed: boolean;
    reason?: string;
  };
  modelStatus: {
    provider: 'gemini' | 'curated-fallback';
    modelName: string;
    geminiConfigured: boolean;
    streamingEnabled: boolean;
    status: 'operational' | 'maintenance' | 'unavailable';
  };
}

export interface AiAdminOverviewStats {
  totalConversations: number;
  activeConversations: number;
  archivedConversations: number;
  totalQuestions: number;
  activeUsers: number;
  responsesGenerated: number;
  failedRequests: number;
  avgResponseTimeMs: number;
  serviceStatus: 'operational' | 'maintenance' | 'unavailable';
  provider: string;
  modelName: string;
  geminiConfigured: boolean;
  recentAuditLogs: Array<{
    id: string;
    adminActor: string;
    action: string;
    targetId?: string;
    reason?: string;
    createdAt: string;
  }>;
}

export interface AiAdminConversationItem {
  id: string;
  aspirantId: string;
  userLabel: string;
  userPlan: string;
  title: string;
  category: string;
  questionCount: number;
  messageCount: number;
  status: 'active' | 'archived';
  createdAt: string;
  updatedAt: string;
}

export interface AiAnalyticsReport {
  range: string;
  totalQuestions: number;
  successfulResponses: number;
  failedRequests: number;
  activeUsers: number;
  avgResponseTimeMs: number;
  totalTokensEstimated: number;
  dailyUsage: Array<{ date: string; questions: number; failed: number }>;
  weeklyUsage: Array<{ week: string; questions: number }>;
  monthlyUsage: Array<{ month: string; questions: number }>;
  topSubjects: Array<{ subject: string; paper: string; count: number }>;
  usageByPlan: Array<{ plan: string; questions: number; users: number }>;
}
