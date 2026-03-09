import { AiInsight, AiForecast } from '../types';

const MOCK_DELAY = 1200;

export const aiService = {
  getInsights: async (): Promise<AiInsight[]> => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    return [
      {
        id: '1',
        type: 'Opportunity',
        title: 'High Conversion Probability',
        description: 'Deal with "TechCorp" shows engagement patterns similar to your top 10% closed-won deals.',
        confidenceScore: 85,
        action: 'Schedule a closing call'
      },
      {
        id: '2',
        type: 'Risk',
        title: 'Churn Risk Detected',
        description: 'Customer "Construct Co" has had 3 negative sentiment emails in the last month.',
        confidenceScore: 72,
        action: 'Review account health'
      },
      {
        id: '3',
        type: 'Prediction',
        title: 'Q4 Revenue Forecast',
        description: 'Based on current pipeline velocity, you are on track to exceed Q4 targets by 15%.',
        confidenceScore: 92
      }
    ];
  },

  getForecast: async (): Promise<AiForecast> => {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    return {
      period: 'Next Month',
      predictedRevenue: 145000,
      confidenceInterval: [130000, 160000]
    };
  }
};