import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';
import { ArrowUpRight, ArrowDownRight, Users, DollarSign, Briefcase, Activity, Plus, Sparkles, BrainCircuit, TrendingUp, AlertTriangle } from 'lucide-react';
import { EngagementTimeline } from '../components/CRM/EngagementTimeline';
import { Button } from '../components/UI/Button';
import { Modal } from '../components/UI/Modal';
import { Input } from '../components/UI/Input';
import { dataService } from '../services/dataService';
import { aiService } from '../services/aiService';
import { Interaction, AiInsight, AiForecast, Customer, Deal } from '../types';

// Mock Data Sets (Reserved for historical trends if DB is empty)
const REVENUE_DATA_6M = [
    { name: 'Jan', revenue: 4000 },
    { name: 'Feb', revenue: 3000 },
    { name: 'Mar', revenue: 2000 },
    { name: 'Apr', revenue: 2780 },
    { name: 'May', revenue: 1890 },
    { name: 'Jun', revenue: 2390 },
];

export const Dashboard: React.FC = () => {
    const [loading, setLoading] = useState(true);
    const [interactions, setInteractions] = useState<Interaction[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [deals, setDeals] = useState<Deal[]>([]);

    const [isLogModalOpen, setIsLogModalOpen] = useState(false);
    const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
    const [isAiModalOpen, setIsAiModalOpen] = useState(false);

    // AI State
    const [aiLoading, setAiLoading] = useState(false);
    const [insights, setInsights] = useState<AiInsight[]>([]);
    const [forecast, setForecast] = useState<AiForecast | null>(null);

    // Chart State
    const [revenueTimeframe, setRevenueTimeframe] = useState('Last 6 months');
    const [customerTimeframe, setCustomerTimeframe] = useState('Last 6 months');

    // Log Interaction Form
    const [logForm, setLogForm] = useState({
        customerId: '',
        type: 'Call',
        notes: ''
    });

    const fetchData = async () => {
        const [ints, custs, dls] = await Promise.all([
            dataService.getInteractions(),
            dataService.getCustomers(),
            dataService.getDeals()
        ]);
        setInteractions(ints);
        setCustomers(custs);
        setDeals(dls);
    };

    useEffect(() => {
        const init = async () => {
            await fetchData();
            setLoading(false);
        };
        init();

        const interval = setInterval(fetchData, 15000);
        return () => clearInterval(interval);
    }, []);

    // Reactive Metrics Calculation
    const totalRevenue = deals
        .filter(d => d.stage === 'Closed Won')
        .reduce((acc, curr) => acc + curr.value, 0);

    const activeCustomers = customers.filter(c => c.status === 'Active').length;
    const pipelineValue = deals
        .filter(d => d.stage !== 'Closed Won' && d.stage !== 'Closed Lost')
        .reduce((acc, curr) => acc + curr.value, 0);

    const winRate = deals.length > 0
        ? Math.round((deals.filter(d => d.stage === 'Closed Won').length / deals.length) * 100)
        : 0;

    const metrics = [
        { label: 'Total Revenue', value: `$${totalRevenue.toLocaleString()}`, trend: 0, trendLabel: 'Live from DB', icon: DollarSign, color: 'text-green-600', bg: 'bg-green-100' },
        { label: 'Active Customers', value: activeCustomers.toLocaleString(), trend: 0, trendLabel: 'Live from DB', icon: Users, color: 'text-blue-600', bg: 'bg-blue-100' },
        { label: 'Pipeline Value', value: `$${pipelineValue.toLocaleString()}`, trend: 0, trendLabel: 'Live from DB', icon: Briefcase, color: 'text-purple-600', bg: 'bg-purple-100' },
        { label: 'Win Rate', value: `${winRate}%`, trend: 0, trendLabel: 'Live from DB', icon: Activity, color: 'text-orange-600', bg: 'bg-orange-100' },
    ];

    const handleFetchAiInsights = async () => {
        setIsAiModalOpen(true);
        setAiLoading(true);
        const [fetchedInsights, fetchedForecast] = await Promise.all([
            aiService.getInsights(),
            aiService.getForecast()
        ]);
        setInsights(fetchedInsights);
        setForecast(fetchedForecast);
        setAiLoading(false);
    };

    const handleLogInteraction = async (e: React.FormEvent) => {
        e.preventDefault();
        const selectedCustomer = customers.find(c => c.id === logForm.customerId);
        if (!selectedCustomer) return;

        await dataService.addInteraction({
            customerId: selectedCustomer.id,
            customerName: selectedCustomer.name,
            type: logForm.type as any,
            notes: logForm.notes,
            date: new Date().toISOString().split('T')[0]
        });
        await fetchData();
        setIsLogModalOpen(false);
        setLogForm({ customerId: '', type: 'Call', notes: '' });
    };

    const handleExportLedger = () => {
        const headers = ['Month,Revenue'];
        const rows = REVENUE_DATA_6M.map(row => `${row.name},${row.revenue}`);
        const csvContent = [headers, ...rows].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', 'revenue_ledger.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (loading) {
        return (
            <div className="flex h-96 items-center justify-center">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Dashboard</h1>
                    <p className="text-slate-500 mt-1">Real-time overview of your business performance.</p>
                </div>
                <div className="flex gap-3">
                    <Button
                        onClick={handleFetchAiInsights}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-200"
                        icon={<Sparkles size={18} />}
                    >
                        AI Assistant
                    </Button>
                    <Button variant="outline" onClick={handleExportLedger}>Export ledger</Button>
                    <Button onClick={() => setIsLogModalOpen(true)} icon={<Plus size={18} />}>Log Interaction</Button>
                </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {metrics.map((metric) => {
                    const Icon = metric.icon;
                    return (
                        <div key={metric.label} className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md hover:-translate-y-1">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-slate-500">{metric.label}</p>
                                    <p className="mt-2 text-3xl font-bold text-slate-900 tracking-tight">{metric.value}</p>
                                </div>
                                <div className={`rounded-xl p-3 ${metric.bg} ${metric.color} transition-transform group-hover:scale-110`}>
                                    <Icon size={24} />
                                </div>
                            </div>
                            <div className="mt-4 flex items-center text-sm">
                                <span className="flex items-center font-semibold text-green-600">
                                    <Activity size={16} className="mr-1" />
                                    Live
                                </span>
                                <span className="ml-2 text-slate-400">{metric.trendLabel}</span>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2 space-y-6 min-w-0">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
                            <h2 className="text-lg font-bold text-slate-900">Revenue Overview</h2>
                        </div>
                        <div className="h-80 w-full">
                            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                                <BarChart data={REVENUE_DATA_6M} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                                    <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `$${value}`} tick={{ fill: '#64748b', fontSize: 12 }} width={60} />
                                    <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }} />
                                    <Bar name="Revenue" dataKey="revenue" fill="#6366f1" radius={[6, 6, 0, 0]} barSize={40} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm h-full">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg font-bold text-slate-900">Recent Activity</h2>
                            <Button variant="ghost" className="text-xs p-1 h-auto" onClick={() => setIsActivityModalOpen(true)}>View All</Button>
                        </div>
                        <EngagementTimeline interactions={interactions} limit={6} />
                    </div>
                </div>
            </div>

            <Modal isOpen={isLogModalOpen} onClose={() => setIsLogModalOpen(false)} title="Log Interaction">
                <form onSubmit={handleLogInteraction} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Select Customer</label>
                        <select
                            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
                            value={logForm.customerId}
                            onChange={e => setLogForm({ ...logForm, customerId: e.target.value })}
                            required
                        >
                            <option value="">Choose a customer...</option>
                            {customers.map(c => (
                                <option key={c.id} value={c.id}>{c.name} ({c.company})</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Interaction Type</label>
                        <select
                            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
                            value={logForm.type}
                            onChange={e => setLogForm({ ...logForm, type: e.target.value })}
                        >
                            <option value="Call">Call</option>
                            <option value="Email">Email</option>
                            <option value="Meeting">Meeting</option>
                            <option value="Note">Note</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Notes</label>
                        <textarea
                            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
                            rows={4}
                            placeholder="Enter details about the interaction..."
                            value={logForm.notes}
                            onChange={e => setLogForm({ ...logForm, notes: e.target.value })}
                            required
                        />
                    </div>
                    <div className="flex justify-end gap-3 mt-6">
                        <Button type="button" variant="outline" onClick={() => setIsLogModalOpen(false)}>Cancel</Button>
                        <Button type="submit">Save Log</Button>
                    </div>
                </form>
            </Modal>

            <Modal isOpen={isAiModalOpen} onClose={() => setIsAiModalOpen(false)} title="AI Assistant & Insights">
                {aiLoading ? (
                    <div className="flex h-64 flex-col items-center justify-center gap-4">
                        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
                        <p className="text-sm font-medium text-slate-500 animate-pulse">Analyzing business data...</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {forecast && (
                            <div className="rounded-xl bg-gradient-to-br from-indigo-50 to-white border border-indigo-100 p-5">
                                <div className="flex items-center gap-2 mb-2">
                                    <BrainCircuit size={18} className="text-indigo-600" />
                                    <h3 className="font-semibold text-indigo-900">Revenue Forecast ({forecast.period})</h3>
                                </div>
                                <p className="text-3xl font-bold text-slate-900">${forecast.predictedRevenue.toLocaleString()}</p>
                                <p className="text-sm text-slate-500 mt-1">
                                    Predicted range: ${forecast.confidenceInterval[0].toLocaleString()} - ${forecast.confidenceInterval[1].toLocaleString()}
                                </p>
                            </div>
                        )}

                        <div className="space-y-3">
                            <h4 className="font-medium text-slate-700 flex items-center gap-2">
                                <Sparkles size={16} className="text-yellow-500" />
                                Key Insights
                            </h4>
                            {insights.map((insight) => (
                                <div key={insight.id} className="rounded-lg border border-slate-200 p-4 hover:shadow-md transition-shadow">
                                    <div className="flex items-start justify-between">
                                        <div className="flex gap-3">
                                            <div className={`mt-0.5 rounded-full p-1.5 ${insight.type === 'Opportunity' ? 'bg-green-100 text-green-600' :
                                                    insight.type === 'Risk' ? 'bg-red-100 text-red-600' :
                                                        'bg-blue-100 text-blue-600'
                                                }`}>
                                                {insight.type === 'Opportunity' && <TrendingUp size={14} />}
                                                {insight.type === 'Risk' && <AlertTriangle size={14} />}
                                                {insight.type === 'Prediction' && <BrainCircuit size={14} />}
                                            </div>
                                            <div>
                                                <h5 className="font-semibold text-slate-900 text-sm">{insight.title}</h5>
                                                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{insight.description}</p>
                                                {insight.action && (
                                                    <button className="mt-2 text-xs font-medium text-indigo-600 hover:text-indigo-800">
                                                        Recommended Action: {insight.action} →
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end">
                                            <span className="text-xs font-bold text-slate-900">{insight.confidenceScore}%</span>
                                            <span className="text-[10px] text-slate-400">confidence</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="flex justify-end pt-4 border-t border-slate-100">
                            <Button onClick={() => setIsAiModalOpen(false)}>Close</Button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};