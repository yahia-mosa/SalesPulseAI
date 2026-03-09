import React, { useEffect, useState, useRef } from 'react';
import { Plus, GripVertical, DollarSign, MoreHorizontal, Filter, Pencil, Trash2 } from 'lucide-react';
import { Deal, DealStage } from '../types';
import { DEAL_STAGES } from '../constants';
import { dataService } from '../services/dataService';
import { Button } from '../components/UI/Button';
import { Modal } from '../components/UI/Modal';
import { Input } from '../components/UI/Input';

export const Sales: React.FC = () => {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [priorityFilter, setPriorityFilter] = useState('All');
  
  // Menu State
  const [activeMenuDealId, setActiveMenuDealId] = useState<string | null>(null);
  
  // Edit/Create State
  const [isEditing, setIsEditing] = useState(false);
  const [currentDealId, setCurrentDealId] = useState<string | null>(null);

  // New Deal State
  const [formData, setFormData] = useState({
    title: '',
    value: '',
    customerName: '',
    priority: 'Medium',
    stage: DealStage.Lead
  });

  // Ref for clicking outside menu
  const menuRef = useRef<HTMLDivElement>(null);

  const fetchDeals = async () => {
    const data = await dataService.getDeals();
    setDeals(data);
  };

  useEffect(() => {
    fetchDeals();
    const interval = setInterval(fetchDeals, 30000);
    return () => clearInterval(interval);
  }, []);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setActiveMenuDealId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSaveDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (isEditing && currentDealId) {
        // Update existing deal
        const dealToUpdate = deals.find(d => d.id === currentDealId);
        if (dealToUpdate) {
            await dataService.updateDeal({
                ...dealToUpdate,
                title: formData.title,
                value: Number(formData.value),
                customerName: formData.customerName,
                priority: formData.priority as any,
                stage: formData.stage
            });
        }
    } else {
        // Create new deal
        await dataService.addDeal({
            title: formData.title,
            value: Number(formData.value),
            customerName: formData.customerName,
            priority: formData.priority as any,
            stage: formData.stage,
            expectedCloseDate: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0] // +30 days
        });
    }

    await fetchDeals();
    setLoading(false);
    setIsModalOpen(false);
    resetForm();
  };

  const resetForm = () => {
      setFormData({ title: '', value: '', customerName: '', priority: 'Medium', stage: DealStage.Lead });
      setIsEditing(false);
      setCurrentDealId(null);
  };

  const openCreateModal = () => {
      resetForm();
      setIsModalOpen(true);
  };

  const openEditModal = (deal: Deal) => {
      setFormData({
          title: deal.title,
          value: deal.value.toString(),
          customerName: deal.customerName,
          priority: deal.priority,
          stage: deal.stage
      });
      setIsEditing(true);
      setCurrentDealId(deal.id);
      setIsModalOpen(true);
      setActiveMenuDealId(null);
  };

  const handleDeleteDeal = async (id: string) => {
      if (window.confirm('Are you sure you want to delete this deal?')) {
          await dataService.deleteDeal(id);
          await fetchDeals();
      }
      setActiveMenuDealId(null);
  };

  const toggleMenu = (e: React.MouseEvent, dealId: string) => {
      e.stopPropagation();
      if (activeMenuDealId === dealId) {
          setActiveMenuDealId(null);
      } else {
          setActiveMenuDealId(dealId);
      }
  };

  const getPriorityColor = (priority: string) => {
    switch(priority) {
        case 'High': return 'bg-red-50 text-red-700 border border-red-200';
        case 'Medium': return 'bg-orange-50 text-orange-700 border border-orange-200';
        case 'Low': return 'bg-blue-50 text-blue-700 border border-blue-200';
        default: return 'bg-gray-100 text-gray-700';
    }
  };

  const filteredDeals = deals.filter(d => priorityFilter === 'All' || d.priority === priorityFilter);

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col animate-in fade-in duration-500">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Sales Pipeline</h1>
          <p className="text-slate-500 mt-1">Track your deals from lead to close.</p>
        </div>
        <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2">
                <Filter size={16} className="text-gray-400" />
                <select 
                    className="text-sm bg-transparent outline-none text-gray-700"
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value)}
                >
                    <option value="All">All Priorities</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                </select>
            </div>
            <Button onClick={openCreateModal} icon={<Plus size={18} />} className="shadow-lg shadow-indigo-500/20">
            New Deal
            </Button>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto pb-4">
        <div className="flex h-full min-w-max gap-6 px-1">
          {DEAL_STAGES.map((stage) => {
            const stageDeals = filteredDeals.filter((deal) => deal.stage === stage);
            const stageValue = stageDeals.reduce((sum, deal) => sum + deal.value, 0);

            return (
              <div key={stage} className="flex h-full w-80 flex-col rounded-2xl bg-slate-100/70 border border-slate-200/60 p-3">
                <div className="mb-4 px-2 pt-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-slate-700 text-sm uppercase tracking-wide">{stage}</h3>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-slate-600 shadow-sm border border-slate-200">
                      {stageDeals.length}
                    </span>
                  </div>
                  <div className="mt-2 h-1 w-full rounded-full bg-slate-200 overflow-hidden">
                       <div className="h-full bg-indigo-500" style={{ width: '40%' }}></div>
                  </div>
                  <p className="mt-2 text-xs font-semibold text-slate-400">
                    Total: <span className="text-slate-700">${stageValue.toLocaleString()}</span>
                  </p>
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent">
                  {stageDeals.map((deal) => (
                    <div
                      key={deal.id}
                      className="group relative cursor-move rounded-xl border border-white bg-white p-4 shadow-sm hover:border-indigo-300 hover:shadow-md transition-all duration-200"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${getPriorityColor(deal.priority)}`}>
                            {deal.priority}
                        </span>
                        <div className="relative">
                            <button 
                                onClick={(e) => toggleMenu(e, deal.id)}
                                className="text-slate-300 hover:text-slate-600 transition-colors rounded p-1 hover:bg-slate-50"
                            >
                                <MoreHorizontal size={16} />
                            </button>
                            
                            {/* Dropdown Menu */}
                            {activeMenuDealId === deal.id && (
                                <div ref={menuRef} className="absolute right-0 top-8 z-50 w-32 rounded-lg border border-slate-200 bg-white shadow-xl animate-in fade-in zoom-in duration-100">
                                    <button 
                                        onClick={() => openEditModal(deal)}
                                        className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 first:rounded-t-lg"
                                    >
                                        <Pencil size={12} /> Edit
                                    </button>
                                    <button 
                                        onClick={() => handleDeleteDeal(deal.id)}
                                        className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-red-600 hover:bg-red-50 last:rounded-b-lg"
                                    >
                                        <Trash2 size={12} /> Delete
                                    </button>
                                </div>
                            )}
                        </div>
                      </div>
                      <h4 className="font-semibold text-slate-900 line-clamp-2 leading-tight">{deal.title}</h4>
                      <p className="text-xs text-slate-500 mt-1 font-medium">{deal.customerName}</p>
                      <div className="mt-4 flex items-center justify-between border-t border-slate-50 pt-3">
                        <div className="flex items-center gap-1 text-sm font-bold text-slate-900">
                            <DollarSign size={14} className="text-slate-400" />
                            {deal.value.toLocaleString()}
                        </div>
                        <div className="h-6 w-6 rounded-full bg-indigo-100 flex items-center justify-center text-[10px] font-bold text-indigo-700">
                            {deal.customerName[0]}
                        </div>
                      </div>
                    </div>
                  ))}
                  {stageDeals.length === 0 && (
                      <div className="flex h-32 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/50 text-slate-400">
                          <Plus size={24} className="mb-2 opacity-50"/>
                          <p className="text-sm font-medium">No deals yet</p>
                      </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={isEditing ? "Edit Deal" : "Create New Deal"}>
        <form onSubmit={handleSaveDeal} className="space-y-4">
            <Input 
                label="Deal Title" 
                placeholder="e.g. Enterprise License"
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
                required
            />
            <Input 
                label="Value ($)" 
                type="number"
                placeholder="5000"
                value={formData.value}
                onChange={e => setFormData({...formData, value: e.target.value})}
                required
            />
            <Input 
                label="Customer Name" 
                placeholder="Acme Corp"
                value={formData.customerName}
                onChange={e => setFormData({...formData, customerName: e.target.value})}
                required
            />
             <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Stage</label>
                    <select 
                        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
                        value={formData.stage}
                        onChange={e => setFormData({...formData, stage: e.target.value as DealStage})}
                    >
                        {DEAL_STAGES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                 </div>
                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Priority</label>
                    <select 
                        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
                        value={formData.priority}
                        onChange={e => setFormData({...formData, priority: e.target.value})}
                    >
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                    </select>
                 </div>
             </div>
             
             <div className="flex justify-end gap-3 mt-6">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                <Button type="submit" isLoading={loading}>{isEditing ? 'Update Deal' : 'Create Deal'}</Button>
            </div>
        </form>
      </Modal>
    </div>
  );
};