import { Customer, Deal, Task, Interaction, Survey, Campaign } from '../types';
import { DealStage } from '../types';

export const initialCustomers: Customer[] = [
  { id: '1', name: 'Alice Johnson', email: 'alice@techcorp.com', phone: '555-0101', company: 'TechCorp', status: 'Active', lastContact: '2023-10-25' },
  { id: '2', name: 'Bob Smith', email: 'bob@logisticssolutions.com', phone: '555-0102', company: 'Logistics Solutions', status: 'Lead', lastContact: '2023-10-24' },
  { id: '3', name: 'Charlie Davis', email: 'charlie@innovate.io', phone: '555-0103', company: 'Innovate IO', status: 'Prospect', lastContact: '2023-10-20' },
  { id: '4', name: 'Diana Prince', email: 'diana@themiscira.com', phone: '555-0104', company: 'Themiscira Inc', status: 'Active', lastContact: '2023-10-26' },
  { id: '5', name: 'Evan Wright', email: 'evan@construct.com', phone: '555-0105', company: 'Construct Co', status: 'Churned', lastContact: '2023-09-15' },
];

export const initialDeals: Deal[] = [
  { id: '101', title: 'Enterprise License', value: 25000, customerName: 'TechCorp', stage: DealStage.Negotiation, priority: 'High', expectedCloseDate: '2023-11-15' },
  { id: '102', title: 'Logistics Optimization', value: 12000, customerName: 'Logistics Solutions', stage: DealStage.Proposal, priority: 'Medium', expectedCloseDate: '2023-11-20' },
  { id: '103', title: 'Startup Package', value: 5000, customerName: 'Innovate IO', stage: DealStage.Lead, priority: 'Low', expectedCloseDate: '2023-12-01' },
  { id: '104', title: 'Cloud Migration', value: 45000, customerName: 'Themiscira Inc', stage: DealStage.ClosedWon, priority: 'High', expectedCloseDate: '2023-10-10' },
  { id: '105', title: 'Maintenance Contract', value: 3000, customerName: 'Construct Co', stage: DealStage.ClosedLost, priority: 'Low', expectedCloseDate: '2023-09-30' },
];

export const initialTasks: Task[] = [
  { id: '201', title: 'Follow up on proposal', description: 'Check in with Bob regarding the logistics optimizations.', dueDate: '2023-10-27', priority: 'High', status: 'Pending', assignedTo: 'Me' },
  { id: '202', title: 'Prepare Q4 Report', description: 'Gather metrics for the quarterly review.', dueDate: '2023-10-31', priority: 'Medium', status: 'Pending', assignedTo: 'Me' },
  { id: '203', title: 'Client Lunch', description: 'Lunch with Alice at TechCorp.', dueDate: '2023-11-05', priority: 'Low', status: 'Completed', assignedTo: 'Me' },
];

export const initialInteractions: Interaction[] = [
  { id: '301', customerId: '1', customerName: 'Alice Johnson', type: 'Call', notes: 'Discussed renewal terms for Q4.', date: '2023-10-25' },
  { id: '302', customerId: '2', customerName: 'Bob Smith', type: 'Email', notes: 'Sent initial proposal draft.', date: '2023-10-24' },
  { id: '303', customerId: '1', customerName: 'Alice Johnson', type: 'Meeting', notes: 'Product demo with engineering team.', date: '2023-10-20' },
  { id: '304', customerId: '3', customerName: 'Charlie Davis', type: 'Note', notes: 'Interested in the premium tier, needs budget approval.', date: '2023-10-18' },
];

export const initialSurveys: Survey[] = [
  { id: '401', title: 'Q3 Customer Satisfaction', type: 'CSAT', responseCount: 124, status: 'Closed', createdAt: '2023-09-01' },
  { id: '402', title: 'Product Feature Feedback', type: 'Market Research', responseCount: 45, status: 'Active', createdAt: '2023-10-01' },
  { id: '403', title: 'NPS Survey 2023', type: 'NPS', responseCount: 0, status: 'Draft', createdAt: '2023-10-26' },
];

export const initialCampaigns: Campaign[] = [
  { id: '501', name: 'Black Friday Sale', status: 'Scheduled', budget: 5000, startDate: '2023-11-20', endDate: '2023-11-27', reach: 0, platform: 'Ads' },
  { id: '502', name: 'Q4 Webinar Series', status: 'Active', budget: 1500, startDate: '2023-10-01', endDate: '2023-12-31', reach: 3500, platform: 'Email' },
];