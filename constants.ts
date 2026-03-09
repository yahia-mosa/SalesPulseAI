import { DealStage } from './types';

// Robust Email Regex (RFC 5322 compliant for most practical use cases)
export const EMAIL_REGEX = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

// Min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

export const DEAL_STAGES: DealStage[] = [
  DealStage.Lead,
  DealStage.Proposal,
  DealStage.Negotiation,
  DealStage.ClosedWon,
  DealStage.ClosedLost
];

export const MOCK_METRICS = [
  { label: 'Total Revenue', value: '$124,500', trend: 12.5, trendLabel: 'vs last month' },
  { label: 'Active Customers', value: '1,240', trend: 8.2, trendLabel: 'vs last month' },
  { label: 'Deals in Pipeline', value: '45', trend: -2.4, trendLabel: 'vs last month' },
  { label: 'Win Rate', value: '64%', trend: 4.1, trendLabel: 'vs last month' },
];