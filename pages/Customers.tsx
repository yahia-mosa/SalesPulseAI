import React, { useEffect, useState, useRef } from 'react';
import { Plus, Search, Filter, MoreHorizontal, Mail, Phone, Building, ArrowUpDown, Pencil, Trash2 } from 'lucide-react';
import { Customer } from '../types';
import { dataService } from '../services/dataService';
import { Button } from '../components/UI/Button';
import { Input } from '../components/UI/Input';
import { Modal } from '../components/UI/Modal';

export const Customers: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Sort State
  const [sortConfig, setSortConfig] = useState<{ key: keyof Customer; direction: 'asc' | 'desc' } | null>(null);

  // Menu & Edit State
  const [activeMenuCustomerId, setActiveMenuCustomerId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [currentCustomerId, setCurrentCustomerId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    status: 'Active'
  });

  const fetchCustomers = async () => {
    const data = await dataService.getCustomers();
    setCustomers(data);
  };

  useEffect(() => {
    fetchCustomers();
    const interval = setInterval(fetchCustomers, 30000);
    return () => clearInterval(interval);
  }, []);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setActiveMenuCustomerId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSort = (key: keyof Customer) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const resetForm = () => {
      setFormData({ name: '', email: '', phone: '', company: '', status: 'Active' });
      setIsEditing(false);
      setCurrentCustomerId(null);
  };

  const openCreateModal = () => {
      resetForm();
      setIsModalOpen(true);
  };

  const openEditModal = (customer: Customer) => {
      setFormData({
          name: customer.name,
          email: customer.email,
          phone: customer.phone,
          company: customer.company,
          status: customer.status
      });
      setIsEditing(true);
      setCurrentCustomerId(customer.id);
      setIsModalOpen(true);
      setActiveMenuCustomerId(null);
  };

  const handleSaveCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (isEditing && currentCustomerId) {
        // Edit logic
        const customerToUpdate = customers.find(c => c.id === currentCustomerId);
        if (customerToUpdate) {
             await dataService.updateCustomer({
                ...customerToUpdate,
                ...formData,
                status: formData.status as any
            });
        }
    } else {
        // Create logic
        await dataService.addCustomer({
            ...formData,
            status: formData.status as any,
            lastContact: new Date().toISOString().split('T')[0]
        });
    }

    await fetchCustomers();
    setLoading(false);
    setIsModalOpen(false);
    resetForm();
  };

  const handleDeleteCustomer = async (id: string) => {
      if (window.confirm('Are you sure you want to delete this customer?')) {
          await dataService.deleteCustomer(id);
          await fetchCustomers();
      }
      setActiveMenuCustomerId(null);
  };

  const toggleMenu = (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      setActiveMenuCustomerId(activeMenuCustomerId === id ? null : id);
  };

  const filteredCustomers = customers.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  }).sort((a, b) => {
      if (!sortConfig) return 0;
      
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];

      if (aValue < bValue) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'Lead': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Prospect': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'Churned': return 'bg-slate-100 text-slate-600 border-slate-200';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Customers</h1>
          <p className="text-slate-500 mt-1">Manage your relationships and accounts.</p>
        </div>
        <Button onClick={openCreateModal} icon={<Plus size={18} />} className="shadow-lg shadow-indigo-500/20">
          Add Customer
        </Button>
      </div>

      <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search customers by name, company, or email..." 
            className="w-full rounded-lg border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
            <Filter size={18} className="text-slate-400" />
            <select 
                className="rounded-lg border border-slate-300 bg-slate-50 py-2.5 pl-3 pr-8 text-sm outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
            >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Lead">Lead</option>
                <option value="Prospect">Prospect</option>
                <option value="Churned">Churned</option>
            </select>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 font-semibold">Customer</th>
                <th className="px-6 py-4 font-semibold">Contact Info</th>
                <th className="px-6 py-4 font-semibold">Company</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">
                    <div 
                        className="flex items-center gap-1 cursor-pointer hover:text-slate-700 select-none"
                        onClick={() => handleSort('lastContact')}
                    >
                        Last Contact
                        <ArrowUpDown size={14} className={sortConfig?.key === 'lastContact' ? 'text-indigo-600' : 'text-slate-400'} />
                    </div>
                </th>
                <th className="px-6 py-4 font-semibold"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCustomers.map((customer) => (
                <tr key={customer.id} className="group hover:bg-slate-50/80 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 flex-shrink-0 rounded-full bg-gradient-to-br from-indigo-100 to-white border border-indigo-100 flex items-center justify-center text-indigo-700 font-bold shadow-sm">
                        {customer.name[0]}
                      </div>
                      <div className="font-semibold text-slate-900">{customer.name}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center gap-2 text-slate-600">
                        <Mail size={14} className="text-slate-400"/> {customer.email}
                      </div>
                      <div className="flex items-center gap-2 text-slate-500 text-xs">
                         <Phone size={12} className="text-slate-400"/> {customer.phone}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                     <div className="flex items-center gap-2">
                        <Building size={14} className="text-slate-400" />
                        <span className="font-medium">{customer.company}</span>
                     </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusColor(customer.status)}`}>
                      {customer.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-500 font-medium">{customer.lastContact}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="relative inline-block text-left">
                        <button 
                            onClick={(e) => toggleMenu(e, customer.id)}
                            className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-colors"
                        >
                            <MoreHorizontal size={20} />
                        </button>
                        
                        {activeMenuCustomerId === customer.id && (
                            <div ref={menuRef} className="absolute right-0 top-full mt-2 z-50 w-32 rounded-lg border border-slate-200 bg-white shadow-xl animate-in fade-in zoom-in duration-100">
                                <button 
                                    onClick={() => openEditModal(customer)}
                                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 first:rounded-t-lg"
                                >
                                    <Pencil size={12} /> Edit
                                </button>
                                <button 
                                    onClick={() => handleDeleteCustomer(customer.id)}
                                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-red-600 hover:bg-red-50 last:rounded-b-lg"
                                >
                                    <Trash2 size={12} /> Delete
                                </button>
                            </div>
                        )}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredCustomers.length === 0 && (
                <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                        No customers found matching your search.
                    </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={isEditing ? "Edit Customer" : "Add New Customer"}>
        <form onSubmit={handleSaveCustomer} className="space-y-4">
            <Input 
                label="Full Name" 
                placeholder="John Doe" 
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                required
            />
            <Input 
                label="Email Address" 
                type="email"
                placeholder="john@company.com" 
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
                required
            />
            <div className="grid grid-cols-2 gap-4">
                <Input 
                    label="Phone" 
                    placeholder="+20 100 123 4567" 
                    value={formData.phone}
                    onChange={e => setFormData({...formData, phone: e.target.value})}
                />
                <Input 
                    label="Company" 
                    placeholder="Acme Inc" 
                    value={formData.company}
                    onChange={e => setFormData({...formData, company: e.target.value})}
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                <select 
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
                    value={formData.status}
                    onChange={e => setFormData({...formData, status: e.target.value})}
                >
                    <option value="Active">Active</option>
                    <option value="Lead">Lead</option>
                    <option value="Prospect">Prospect</option>
                    <option value="Churned">Churned</option>
                </select>
            </div>
            <div className="flex justify-end gap-3 mt-6">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                <Button type="submit" isLoading={loading}>{isEditing ? 'Update Customer' : 'Create Customer'}</Button>
            </div>
        </form>
      </Modal>
    </div>
  );
};