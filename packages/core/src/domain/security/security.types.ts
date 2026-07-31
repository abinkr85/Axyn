export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface SecurityPolicy {
  autoApprovedTools: string[];
  hitlRequiredTools: string[];
  blacklistedCommands: string[];
}

export interface AuthorizationResult {
  isAllowed: boolean;
  requiresUserApproval: boolean;
  reason?: string;
  riskLevel: RiskLevel;
}
