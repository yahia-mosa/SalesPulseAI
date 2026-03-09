export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'Admin' | 'Sales' | 'Marketing';
  avatar?: string;
  notifications?: {
    emailDeals: boolean;
    emailTasks: boolean;
  };
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  status: 'Active' | 'Lead' | 'Prospect' | 'Churned';
  lastContact: string;
}

export interface Deal {
  id: string;
  title: string;
  value: number;
  customerName: string;
  stage: 'Lead' | 'Proposal' | 'Negotiation' | 'Closed Won' | 'Closed Lost';
  priority: 'High' | 'Medium' | 'Low';
  expectedCloseDate: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Pending' | 'Completed';
  assignedTo: string;
}

export interface Metric {
  label: string;
  value: string;
  trend: number;
  trendLabel: string;
}

export interface Interaction {
  id: string;
  customerId: string;
  customerName: string;
  type: 'Call' | 'Email' | 'Meeting' | 'Note';
  notes: string;
  date: string;
}

export interface Survey {
  id: string;
  title: string;
  type: 'NPS' | 'CSAT' | 'Market Research';
  responseCount: number;
  status: 'Active' | 'Draft' | 'Closed';
  createdAt: string;
}

export interface Campaign {
  id: string;
  name: string;
  status: 'Active' | 'Draft' | 'Completed' | 'Scheduled';
  budget: number;
  startDate: string;
  endDate: string;
  reach: number;
  platform: 'Email' | 'Social' | 'Ads';
}

export enum DealStage {
  Lead = 'Lead',
  Proposal = 'Proposal',
  Negotiation = 'Negotiation',
  ClosedWon = 'Closed Won',
  ClosedLost = 'Closed Lost',
}

// --- AI & Advanced Types ---

export interface AiInsight {
  id: string;
  type: 'Opportunity' | 'Risk' | 'Prediction';
  title: string;
  description: string;
  confidenceScore: number; // 0 to 100
  action?: string;
}

export interface AiForecast {
  period: string;
  predictedRevenue: number;
  confidenceInterval: [number, number]; // [min, max]
}