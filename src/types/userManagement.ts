export type PlanTier = 'Free' | 'Basic' | 'Pro' | 'Premium';

export interface UserSummaryRow {
  userId: string;
  uniqueUserCode: string;
  fullName: string;
  avatarUrl: string;
  mobileNumber: string;
  email: string;
  age: number | null;
  targetAttemptYear: number;
  profession: string;
  planTier: PlanTier;
  planDisplayName: string;
  subscriptionStatus: string;
  accountStatus: 'Active' | 'Suspended' | 'Under Review';
  registeredAt: string;
  lastLoginAt: string;
}

export interface UsersDashboardSummary {
  totalRegistered: number;
  activeSubscribers: number;
  freePlanUsers: number;
  newRegistrations: number;
  tabCounts: {
    all: number;
    Free: number;
    Basic: number;
    Pro: number;
    Premium: number;
  };
}

export interface UserDossier {
  profile: {
    userId: string;
    uniqueUserCode: string;
    fullName: string;
    avatarUrl: string;
    mobileNumber: string;
    email: string;
    dateOfBirth: string;
    gender: string;
    addressStreet: string;
    addressCity: string;
    addressState: string;
    addressPincode: string;
    accountStatus: 'Active' | 'Suspended' | 'Under Review';
    registrationPlatform: string;
    verificationStatus: string;
    registeredAt: string;
    lastLoginAt: string;
  };
  examProfile: {
    targetExam: string;
    targetAttemptYear: number;
    totalPrelimsAttempts: number;
    prelimsCleared: number;
    totalMainsAttempts: number;
    interviewAttempts: number;
    optionalSubject: string;
    preferredService: string;
    preparationStage: string;
  };
  education: {
    highestQualification: string;
    degree: string;
    specialization: string;
    institution: string;
    graduationYear: number | null;
    additionalQualifications: string;
  };
  professional: {
    profession: string;
    employmentStatus: string;
    organization: string;
    experienceYears: number;
    aspirantCategory: string;
  };
  subscription: {
    planTier: PlanTier;
    planDisplayName: string;
    status: string;
    billingCycle: string;
    purchaseDate: string;
    expiryDate: string;
    renewalDate: string;
    paymentAmount: number;
    transactionReference: string;
    autoRenew: boolean;
  };
  subscriptionHistory: Array<{
    id: string;
    planTier: string;
    planDisplayName: string;
    status: string;
    amount: number;
    transactionReference: string;
    paymentMethod: string;
    purchaseDate: string;
    expiryDate: string;
    changedBy: string;
    notes: string;
  }>;
  activity: {
    studyPlanProgress: number;
    studyHours: number;
    learningSpaceCompleted: number;
    videoCompletionPercent: number;
    notebookDocsCount: number;
    notesCreatedCount: number;
    pyqsAttempted: number;
    mcqsAttempted: number;
    mockTestsTaken: number;
    mockAvgScore: number;
    habitsActive: number;
    skillsActive: number;
    journalEntriesCount: number;
    lastActiveAt: string;
  };
  devices: Array<{
    id: string;
    platform: string;
    deviceName: string;
    browserOrOs: string;
    ipAddress: string;
    lastLoginAt: string;
    isCurrent: boolean;
  }>;
  adminNotes: Array<{
    id: string;
    noteType: 'remark' | 'support' | 'complaint';
    content: string;
    authorAdmin: string;
    createdAt: string;
  }>;
  auditLogs: Array<{
    id: string;
    adminActor: string;
    adminRole: string;
    action: string;
    details: Record<string, any>;
    createdAt: string;
  }>;
}
