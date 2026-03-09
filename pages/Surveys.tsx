import React, { useEffect, useState } from 'react';
import { Plus, BarChart2, CheckCircle, Clock, Trash2, Edit2 } from 'lucide-react';
import { Survey } from '../types';
import { dataService } from '../services/dataService';
import { Button } from '../components/UI/Button';
import { Modal } from '../components/UI/Modal';
import { Input } from '../components/UI/Input';

export const Surveys: React.FC = () => {
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [editingSurvey, setEditingSurvey] = useState<Survey | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    type: 'NPS',
    status: 'Draft'
  });

  const fetchSurveys = async () => {
    const data = await dataService.getSurveys();
    setSurveys(data);
  };

  useEffect(() => {
    fetchSurveys();
  }, []);

  const handleOpenModal = (survey?: Survey) => {
    if (survey) {
      setEditingSurvey(survey);
      setFormData({
        title: survey.title,
        type: survey.type,
        status: survey.status
      });
    } else {
      setEditingSurvey(null);
      setFormData({ title: '', type: 'NPS', status: 'Draft' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    if (editingSurvey) {
      await dataService.updateSurvey({
        ...editingSurvey,
        title: formData.title,
        type: formData.type as any,
        status: formData.status as any
      });
    } else {
      await dataService.addSurvey({
        title: formData.title,
        type: formData.type as any,
        responseCount: 0,
        status: formData.status as any,
        createdAt: new Date().toISOString().split('T')[0]
      });
    }
    await fetchSurveys();
    setLoading(false);
    setIsModalOpen(false);
    setEditingSurvey(null);
    setFormData({ title: '', type: 'NPS', status: 'Draft' });
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this survey?')) {
      setSurveys(prev => prev.filter(s => s.id !== id));
      await dataService.deleteSurvey(id);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Surveys</h1>
          <p className="text-slate-500 mt-1">Collect feedback and measure customer satisfaction.</p>
        </div>
        <Button onClick={() => handleOpenModal()} icon={<Plus size={18} />}>
          Create Survey
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {surveys.map((survey) => (
          <div key={survey.id} className="group relative rounded-xl border border-slate-200 bg-white p-6 shadow-sm hover:border-indigo-300 hover:shadow-md transition-all">
            <div className="flex items-start justify-between mb-4">
              <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${survey.type === 'NPS' ? 'bg-purple-100 text-purple-600' :
                  survey.type === 'CSAT' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'
                }`}>
                <BarChart2 size={20} />
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${survey.status === 'Active' ? 'bg-green-100 text-green-700' :
                    survey.status === 'Draft' ? 'bg-gray-100 text-gray-700' : 'bg-slate-100 text-slate-500'
                  }`}>
                  {survey.status}
                </span>
              </div>
            </div>
            <h3 className="font-semibold text-slate-900">{survey.title}</h3>
            <p className="text-sm text-slate-500 mt-1">Type: {survey.type}</p>

            <div className="mt-6 flex items-center justify-between text-sm">
              <div className="flex items-center text-slate-500">
                <CheckCircle size={16} className="mr-1.5 text-slate-400" />
                {survey.responseCount} Responses
              </div>
              <div className="flex items-center text-slate-400 text-xs">
                <Clock size={14} className="mr-1" />
                {survey.createdAt}
              </div>
            </div>

            {/* Hover Actions */}
            <div className="absolute top-4 right-4 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
              <button
                onClick={() => handleOpenModal(survey)}
                className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md"
                title="Edit Survey"
              >
                <Edit2 size={14} />
              </button>
              <button
                onClick={() => handleDelete(survey.id)}
                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md"
                title="Delete Survey"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingSurvey ? "Edit Survey" : "Create New Survey"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Survey Title"
            placeholder="e.g. Q4 Customer Feedback"
            value={formData.title}
            onChange={e => setFormData({ ...formData, title: e.target.value })}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
              <select
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
                value={formData.type}
                onChange={e => setFormData({ ...formData, type: e.target.value })}
              >
                <option value="NPS">NPS</option>
                <option value="CSAT">CSAT</option>
                <option value="Market Research">Market Research</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
              <select
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
                value={formData.status}
                onChange={e => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="Draft">Draft</option>
                <option value="Active">Active</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={loading}>{editingSurvey ? "Update Survey" : "Create Survey"}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};