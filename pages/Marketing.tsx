import React, { useEffect, useState } from 'react';
import { Megaphone, Users, BarChart2, Plus, Calendar, DollarSign, Target, Trash2, Edit2 } from 'lucide-react';
import { Button } from '../components/UI/Button';
import { Modal } from '../components/UI/Modal';
import { Input } from '../components/UI/Input';
import { Campaign } from '../types';
import { dataService } from '../services/dataService';

export const Marketing: React.FC = () => {
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const [loading, setLoading] = useState(false);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isLearnMoreOpen, setIsLearnMoreOpen] = useState(false);
    const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        budget: '',
        startDate: '',
        endDate: '',
        platform: 'Email',
        status: 'Draft'
    });

    const fetchCampaigns = async () => {
        const data = await dataService.getCampaigns();
        setCampaigns(data);
    };

    useEffect(() => {
        fetchCampaigns();
    }, []);

    const handleOpenModal = (campaign?: Campaign) => {
        if (campaign) {
            setEditingCampaign(campaign);
            setFormData({
                name: campaign.name,
                budget: campaign.budget.toString(),
                startDate: campaign.startDate,
                endDate: campaign.endDate,
                platform: campaign.platform,
                status: campaign.status
            });
        } else {
            setEditingCampaign(null);
            setFormData({ name: '', budget: '', startDate: '', endDate: '', platform: 'Email', status: 'Draft' });
        }
        setIsCreateModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        if (editingCampaign) {
            await dataService.updateCampaign({
                ...editingCampaign,
                name: formData.name,
                budget: Number(formData.budget),
                startDate: formData.startDate,
                endDate: formData.endDate,
                platform: formData.platform as any,
                status: formData.status as any
            });
        } else {
            await dataService.addCampaign({
                name: formData.name,
                budget: Number(formData.budget),
                startDate: formData.startDate,
                endDate: formData.endDate,
                platform: formData.platform as any,
                status: formData.status as any,
                reach: 0
            });
        }
        await fetchCampaigns();
        setLoading(false);
        setIsCreateModalOpen(false);
        setEditingCampaign(null);
        setFormData({ name: '', budget: '', startDate: '', endDate: '', platform: 'Email', status: 'Draft' });
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this campaign?')) {
            // Optimistic update
            setCampaigns(prev => prev.filter(c => c.id !== id));
            await dataService.deleteCampaign(id);
        }
    };

    const activeCampaignsCount = campaigns.filter(c => c.status === 'Active').length;
    const totalReach = campaigns.reduce((acc, curr) => acc + curr.reach, 0);

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Marketing Hub</h1>
                    <p className="text-slate-500 mt-1">Manage campaigns and audiences.</p>
                </div>
                <Button onClick={() => handleOpenModal()} icon={<Plus size={18} />}>
                    Create Campaign
                </Button>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="h-10 w-10 rounded-lg bg-pink-100 flex items-center justify-center text-pink-600 mb-4">
                        <Megaphone size={20} />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900">Active Campaigns</h3>
                    <p className="text-3xl font-bold text-slate-900 mt-2">{activeCampaignsCount}</p>
                    <p className="text-sm text-slate-500 mt-1">Total scheduled: {campaigns.filter(c => c.status === 'Scheduled').length}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 mb-4">
                        <Users size={20} />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900">Total Reach</h3>
                    <p className="text-3xl font-bold text-slate-900 mt-2">{totalReach.toLocaleString()}</p>
                    <p className="text-sm text-slate-500 mt-1">across all channels</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center text-green-600 mb-4">
                        <BarChart2 size={20} />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900">Avg. Click Rate</h3>
                    <p className="text-3xl font-bold text-slate-900 mt-2">4.2%</p>
                    <p className="text-sm text-slate-500 mt-1">Top 10% of industry</p>
                </div>
            </div>

            {campaigns.length > 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-100 bg-slate-50">
                        <h3 className="font-semibold text-slate-900">All Campaigns</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-4 font-semibold">Campaign Name</th>
                                    <th className="px-6 py-4 font-semibold">Status</th>
                                    <th className="px-6 py-4 font-semibold">Platform</th>
                                    <th className="px-6 py-4 font-semibold">Budget</th>
                                    <th className="px-6 py-4 font-semibold">Timeline</th>
                                    <th className="px-6 py-4 font-semibold text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {campaigns.map((campaign) => (
                                    <tr key={campaign.id} className="hover:bg-slate-50/50 group">
                                        <td className="px-6 py-4 font-medium text-slate-900">{campaign.name}</td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${campaign.status === 'Active' ? 'bg-green-100 text-green-700' :
                                                    campaign.status === 'Scheduled' ? 'bg-blue-100 text-blue-700' :
                                                        campaign.status === 'Draft' ? 'bg-gray-100 text-gray-700' :
                                                            'bg-slate-100 text-slate-600'
                                                }`}>
                                                {campaign.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600">{campaign.platform}</td>
                                        <td className="px-6 py-4 text-slate-600">${campaign.budget.toLocaleString()}</td>
                                        <td className="px-6 py-4 text-slate-500 text-xs">
                                            {campaign.startDate} <span className="text-slate-300 mx-1">→</span> {campaign.endDate}
                                        </td>
                                        <td className="px-6 py-4 text-right space-x-2">
                                            <button
                                                onClick={() => handleOpenModal(campaign)}
                                                className="opacity-0 group-hover:opacity-100 p-2 text-slate-400 hover:text-indigo-600 transition-all hover:bg-indigo-50 rounded-lg"
                                                title="Edit Campaign"
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(campaign.id)}
                                                className="opacity-0 group-hover:opacity-100 p-2 text-slate-400 hover:text-red-600 transition-all hover:bg-red-50 rounded-lg"
                                                title="Delete Campaign"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
                    <div className="mx-auto h-24 w-24 rounded-full bg-slate-100 flex items-center justify-center mb-4 text-slate-400">
                        <Megaphone size={40} />
                    </div>
                    <h3 className="text-lg font-medium text-slate-900">No campaigns running</h3>
                    <p className="text-slate-500 max-w-sm mx-auto mt-2">Start a new marketing campaign to reach your customers and boost sales.</p>
                    <Button className="mt-6" variant="outline" onClick={() => setIsLearnMoreOpen(true)}>Learn More</Button>
                </div>
            )}

            {/* Create/Edit Modal */}
            <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} title={editingCampaign ? "Edit Campaign" : "Create New Campaign"}>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        label="Campaign Name"
                        placeholder="e.g. Summer Sale 2024"
                        value={formData.name}
                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                        required
                    />
                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label="Budget ($)"
                            type="number"
                            placeholder="1000"
                            icon={<DollarSign size={16} />}
                            value={formData.budget}
                            onChange={e => setFormData({ ...formData, budget: e.target.value })}
                            required
                        />
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Platform</label>
                            <select
                                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
                                value={formData.platform}
                                onChange={e => setFormData({ ...formData, platform: e.target.value })}
                            >
                                <option value="Email">Email Marketing</option>
                                <option value="Social">Social Media</option>
                                <option value="Ads">Paid Ads (PPC)</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label="Start Date"
                            type="date"
                            value={formData.startDate}
                            onChange={e => setFormData({ ...formData, startDate: e.target.value })}
                            required
                        />
                        <Input
                            label="End Date"
                            type="date"
                            value={formData.endDate}
                            onChange={e => setFormData({ ...formData, endDate: e.target.value })}
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                        <select
                            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
                            value={formData.status}
                            onChange={e => setFormData({ ...formData, status: e.target.value })}
                        >
                            <option value="Draft">Draft</option>
                            <option value="Scheduled">Scheduled</option>
                            <option value="Active">Active</option>
                            <option value="Completed">Completed</option>
                        </select>
                    </div>

                    <div className="flex justify-end gap-3 mt-6">
                        <Button type="button" variant="outline" onClick={() => setIsCreateModalOpen(false)}>Cancel</Button>
                        <Button type="submit" isLoading={loading}>{editingCampaign ? "Update Campaign" : "Launch Campaign"}</Button>
                    </div>
                </form>
            </Modal>

            {/* Learn More Modal */}
            <Modal isOpen={isLearnMoreOpen} onClose={() => setIsLearnMoreOpen(false)} title="About Marketing Campaigns">
                <div className="space-y-4 text-slate-600">
                    <p>
                        SalesPulse Marketing Hub allows you to track and manage your promotional activities across different channels.
                    </p>
                    <div className="space-y-3 mt-4">
                        <div className="flex gap-3">
                            <div className="h-8 w-8 shrink-0 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                                <Target size={16} />
                            </div>
                            <div>
                                <h4 className="font-semibold text-slate-900">Define Audiences</h4>
                                <p className="text-sm">Target specific customer segments based on their purchase history and status.</p>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <div className="h-8 w-8 shrink-0 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                                <BarChart2 size={16} />
                            </div>
                            <div>
                                <h4 className="font-semibold text-slate-900">Track ROI</h4>
                                <p className="text-sm">Monitor budget spend versus actual reach and engagement to optimize performance.</p>
                            </div>
                        </div>
                    </div>
                    <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
                        <Button onClick={() => { setIsLearnMoreOpen(false); handleOpenModal(); }}>
                            Start First Campaign
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};