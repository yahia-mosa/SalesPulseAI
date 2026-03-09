import { Customer, Deal, Task, Interaction, Survey, Campaign } from '../types';
import { initialCustomers, initialDeals, initialTasks, initialInteractions, initialSurveys, initialCampaigns } from './mockData';
import { api } from './api';

const USE_MOCK_DATA = false;

const DELAY = 500;

// Helper for Mock Data persistence fallback
const loadFromStorage = <T,>(key: string, initialData: T): T => {
  const stored = localStorage.getItem(key);
  return stored ? JSON.parse(stored) : initialData;
};

const saveToStorage = <T,>(key: string, data: T) => {
  localStorage.setItem(key, JSON.stringify(data));
};

export const dataService = {
  // --- Customers ---
  getCustomers: async (): Promise<Customer[]> => {
    if (!USE_MOCK_DATA) return api.get<Customer[]>('/customers');

    await new Promise(resolve => setTimeout(resolve, DELAY));
    return loadFromStorage('customers', initialCustomers);
  },

  addCustomer: async (customer: Omit<Customer, 'id'>): Promise<Customer> => {
    if (!USE_MOCK_DATA) return api.post<Customer>('/customers', customer);

    await new Promise(resolve => setTimeout(resolve, DELAY));
    const customers = loadFromStorage('customers', initialCustomers);
    const newCustomer = { ...customer, id: crypto.randomUUID() };
    saveToStorage('customers', [newCustomer, ...customers]);
    return newCustomer;
  },

  updateCustomer: async (customer: Customer): Promise<Customer> => {
    if (!USE_MOCK_DATA) return api.put<Customer>(`/customers/${customer.id}`, customer);

    await new Promise(resolve => setTimeout(resolve, DELAY));
    const customers = loadFromStorage('customers', initialCustomers);
    const updatedCustomers = customers.map(c => c.id === customer.id ? customer : c);
    saveToStorage('customers', updatedCustomers);
    return customer;
  },

  deleteCustomer: async (customerId: string): Promise<void> => {
    if (!USE_MOCK_DATA) return api.delete(`/customers/${customerId}`);

    await new Promise(resolve => setTimeout(resolve, DELAY));
    const customers = loadFromStorage('customers', initialCustomers);
    const filteredCustomers = customers.filter(c => c.id !== customerId);
    saveToStorage('customers', filteredCustomers);
  },

  // --- Deals ---
  getDeals: async (): Promise<Deal[]> => {
    if (!USE_MOCK_DATA) return api.get<Deal[]>('/deals');

    await new Promise(resolve => setTimeout(resolve, DELAY));
    return loadFromStorage('deals', initialDeals);
  },

  addDeal: async (deal: Omit<Deal, 'id'>): Promise<Deal> => {
    if (!USE_MOCK_DATA) return api.post<Deal>('/deals', deal);

    await new Promise(resolve => setTimeout(resolve, DELAY));
    const deals = loadFromStorage('deals', initialDeals);
    const newDeal = { ...deal, id: crypto.randomUUID() };
    saveToStorage('deals', [newDeal, ...deals]);
    return newDeal;
  },

  updateDeal: async (deal: Deal): Promise<Deal> => {
    if (!USE_MOCK_DATA) return api.put<Deal>(`/deals/${deal.id}`, deal);

    await new Promise(resolve => setTimeout(resolve, DELAY));
    const deals = loadFromStorage('deals', initialDeals);
    const updatedDeals = deals.map(d => d.id === deal.id ? deal : d);
    saveToStorage('deals', updatedDeals);
    return deal;
  },

  deleteDeal: async (dealId: string): Promise<void> => {
    if (!USE_MOCK_DATA) return api.delete(`/deals/${dealId}`);

    await new Promise(resolve => setTimeout(resolve, DELAY));
    const deals = loadFromStorage('deals', initialDeals);
    const filteredDeals = deals.filter(d => d.id !== dealId);
    saveToStorage('deals', filteredDeals);
  },

  updateDealStage: async (dealId: string, newStage: Deal['stage']): Promise<void> => {
    if (!USE_MOCK_DATA) return api.put(`/deals/${dealId}/stage`, { stage: newStage });

    await new Promise(resolve => setTimeout(resolve, DELAY));
    const deals = loadFromStorage('deals', initialDeals);
    const updatedDeals = deals.map(d => d.id === dealId ? { ...d, stage: newStage } : d);
    saveToStorage('deals', updatedDeals);
  },

  // --- Tasks ---
  getTasks: async (): Promise<Task[]> => {
    if (!USE_MOCK_DATA) return api.get<Task[]>('/tasks');

    await new Promise(resolve => setTimeout(resolve, DELAY));
    return loadFromStorage('tasks', initialTasks);
  },

  addTask: async (task: Omit<Task, 'id'>): Promise<Task> => {
    if (!USE_MOCK_DATA) return api.post<Task>('/tasks', task);

    await new Promise(resolve => setTimeout(resolve, DELAY));
    const tasks = loadFromStorage('tasks', initialTasks);
    const newTask = { ...task, id: crypto.randomUUID() };
    saveToStorage('tasks', [newTask, ...tasks]);
    return newTask;
  },

  updateTask: async (task: Task): Promise<Task> => {
    if (!USE_MOCK_DATA) return api.put<Task>(`/tasks/${task.id}`, task);

    await new Promise(resolve => setTimeout(resolve, DELAY));
    const tasks = loadFromStorage('tasks', initialTasks);
    const updatedTasks = tasks.map(t => t.id === task.id ? task : t);
    saveToStorage('tasks', updatedTasks);
    return task;
  },

  toggleTaskStatus: async (taskId: string): Promise<void> => {
    if (!USE_MOCK_DATA) return api.put(`/tasks/${taskId}/toggle`, {});

    await new Promise(resolve => setTimeout(resolve, DELAY));
    const tasks = loadFromStorage('tasks', initialTasks);
    const updatedTasks = tasks.map(t => t.id === taskId ? { ...t, status: t.status === 'Pending' ? 'Completed' : 'Pending' as 'Pending' | 'Completed' } : t);
    saveToStorage('tasks', updatedTasks);
  },

  deleteTask: async (taskId: string): Promise<void> => {
    if (!USE_MOCK_DATA) return api.delete(`/tasks/${taskId}`);

    await new Promise(resolve => setTimeout(resolve, DELAY));
    const tasks = loadFromStorage('tasks', initialTasks);
    const filteredTasks = tasks.filter(t => t.id !== taskId);
    saveToStorage('tasks', filteredTasks);
  },

  // --- Interactions ---
  getInteractions: async (): Promise<Interaction[]> => {
    if (!USE_MOCK_DATA) return api.get<Interaction[]>('/interactions');

    await new Promise(resolve => setTimeout(resolve, DELAY));
    return loadFromStorage('interactions', initialInteractions);
  },

  addInteraction: async (interaction: Omit<Interaction, 'id'>): Promise<Interaction> => {
    if (!USE_MOCK_DATA) return api.post<Interaction>('/interactions', interaction);

    await new Promise(resolve => setTimeout(resolve, DELAY));
    const interactions = loadFromStorage('interactions', initialInteractions);
    const newInteraction = { ...interaction, id: crypto.randomUUID() };
    saveToStorage('interactions', [newInteraction, ...interactions]);
    return newInteraction;
  },

  // --- Surveys ---
  getSurveys: async (): Promise<Survey[]> => {
    if (!USE_MOCK_DATA) return api.get<Survey[]>('/surveys');

    await new Promise(resolve => setTimeout(resolve, DELAY));
    return loadFromStorage('surveys', initialSurveys);
  },

  addSurvey: async (survey: Omit<Survey, 'id'>): Promise<Survey> => {
    if (!USE_MOCK_DATA) return api.post<Survey>('/surveys', survey);

    await new Promise(resolve => setTimeout(resolve, DELAY));
    const surveys = loadFromStorage('surveys', initialSurveys);
    const newSurvey = { ...survey, id: crypto.randomUUID() };
    saveToStorage('surveys', [newSurvey, ...surveys]);
    return newSurvey;
  },

  updateSurvey: async (survey: Survey): Promise<Survey> => {
    if (!USE_MOCK_DATA) return api.put<Survey>(`/surveys/${survey.id}`, survey);

    await new Promise(resolve => setTimeout(resolve, DELAY));
    const surveys = loadFromStorage('surveys', initialSurveys);
    const updatedSurveys = surveys.map(s => s.id === survey.id ? survey : s);
    saveToStorage('surveys', updatedSurveys);
    return survey;
  },

  deleteSurvey: async (surveyId: string): Promise<void> => {
    if (!USE_MOCK_DATA) return api.delete(`/surveys/${surveyId}`);

    await new Promise(resolve => setTimeout(resolve, DELAY));
    const surveys = loadFromStorage('surveys', initialSurveys);
    const filteredSurveys = surveys.filter(s => s.id !== surveyId);
    saveToStorage('surveys', filteredSurveys);
  },

  // --- Campaigns ---
  getCampaigns: async (): Promise<Campaign[]> => {
    if (!USE_MOCK_DATA) return api.get<Campaign[]>('/campaigns');

    await new Promise(resolve => setTimeout(resolve, DELAY));
    return loadFromStorage('campaigns', initialCampaigns);
  },

  addCampaign: async (campaign: Omit<Campaign, 'id'>): Promise<Campaign> => {
    if (!USE_MOCK_DATA) return api.post<Campaign>('/campaigns', campaign);

    await new Promise(resolve => setTimeout(resolve, DELAY));
    const campaigns = loadFromStorage('campaigns', initialCampaigns);
    const newCampaign = { ...campaign, id: crypto.randomUUID() };
    saveToStorage('campaigns', [newCampaign, ...campaigns]);
    return newCampaign;
  },

  updateCampaign: async (campaign: Campaign): Promise<Campaign> => {
    if (!USE_MOCK_DATA) return api.put<Campaign>(`/campaigns/${campaign.id}`, campaign);

    await new Promise(resolve => setTimeout(resolve, DELAY));
    const campaigns = loadFromStorage('campaigns', initialCampaigns);
    const updatedCampaigns = campaigns.map(c => c.id === campaign.id ? campaign : c);
    saveToStorage('campaigns', updatedCampaigns);
    return campaign;
  },

  deleteCampaign: async (campaignId: string): Promise<void> => {
    if (!USE_MOCK_DATA) return api.delete(`/campaigns/${campaignId}`);

    await new Promise(resolve => setTimeout(resolve, DELAY));
    const campaigns = loadFromStorage('campaigns', initialCampaigns);
    const filteredCampaigns = campaigns.filter(c => c.id !== campaignId);
    saveToStorage('campaigns', filteredCampaigns);
  }
};