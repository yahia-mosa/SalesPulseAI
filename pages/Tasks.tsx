import React, { useEffect, useState } from 'react';
import { Plus, CheckCircle, Circle, Calendar, User as UserIcon, Filter, Trash2, Edit2 } from 'lucide-react';
import { Task } from '../types';
import { dataService } from '../services/dataService';
import { Button } from '../components/UI/Button';
import { Modal } from '../components/UI/Modal';
import { Input } from '../components/UI/Input';

export const Tasks: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dueDate: '',
    priority: 'Medium'
  });

  const fetchTasks = async () => {
    const data = await dataService.getTasks();
    setTasks(data);
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleOpenModal = (task?: Task) => {
    if (task) {
      setEditingTask(task);
      setFormData({
        title: task.title,
        description: task.description,
        dueDate: task.dueDate,
        priority: task.priority
      });
    } else {
      setEditingTask(null);
      setFormData({ title: '', description: '', dueDate: '', priority: 'Medium' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    if (editingTask) {
      await dataService.updateTask({
        ...editingTask,
        ...formData,
        priority: formData.priority as any
      });
    } else {
      await dataService.addTask({
        ...formData,
        status: 'Pending',
        assignedTo: 'Me',
        priority: formData.priority as any
      });
    }
    await fetchTasks();
    setLoading(false);
    setIsModalOpen(false);
    setEditingTask(null);
    setFormData({ title: '', description: '', dueDate: '', priority: 'Medium' });
  };

  const handleToggle = async (id: string) => {
    // Optimistic update
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status: t.status === 'Pending' ? 'Completed' : 'Pending' } : t));
    await dataService.toggleTaskStatus(id);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      // Optimistic update
      setTasks(prev => prev.filter(t => t.id !== id));
      await dataService.deleteTask(id);
    }
  };

  const filteredTasks = tasks.filter(t => priorityFilter === 'All' || t.priority === priorityFilter);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tasks</h1>
          <p className="text-gray-500">Manage your daily activities and follow-ups.</p>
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
          <Button onClick={() => handleOpenModal()} icon={<Plus size={18} />}>
            New Task
          </Button>
        </div>
      </div>

      <div className="grid gap-4">
        {filteredTasks.map((task) => (
          <div key={task.id} className={`group flex items-center justify-between rounded-xl border p-4 transition-all ${task.status === 'Completed' ? 'bg-gray-50 border-gray-100' : 'bg-white border-gray-200 shadow-sm hover:border-indigo-300'}`}>
            <div className="flex items-start gap-4">
              <button
                onClick={() => handleToggle(task.id)}
                className={`mt-1 flex h-6 w-6 items-center justify-center rounded-full border transition-colors ${task.status === 'Completed' ? 'border-green-500 bg-green-50 text-green-600' : 'border-gray-300 text-transparent hover:border-indigo-500'}`}
              >
                <CheckCircle size={16} className={task.status === 'Completed' ? 'opacity-100' : 'opacity-0'} />
              </button>
              <div>
                <h3 className={`font-medium text-gray-900 ${task.status === 'Completed' ? 'line-through text-gray-500' : ''}`}>
                  {task.title}
                </h3>
                <p className="text-sm text-gray-500">{task.description}</p>
                <div className="mt-2 flex items-center gap-4 text-xs text-gray-500">
                  <div className="flex items-center gap-1">
                    <Calendar size={12} />
                    {task.dueDate}
                  </div>
                  <div className="flex items-center gap-1">
                    <UserIcon size={12} />
                    {task.assignedTo}
                  </div>
                  <span className={`rounded-full px-2 py-0.5 font-medium ${task.priority === 'High' ? 'bg-red-100 text-red-700' :
                      task.priority === 'Medium' ? 'bg-orange-100 text-orange-700' :
                        'bg-blue-100 text-blue-700'
                    }`}>
                    {task.priority}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
              <button
                onClick={() => handleOpenModal(task)}
                className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"
                title="Edit Task"
              >
                <Edit2 size={18} />
              </button>
              <button
                onClick={() => handleDelete(task.id)}
                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                title="Delete Task"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
        {filteredTasks.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
            <p className="text-gray-500">No tasks found for this filter.</p>
          </div>
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingTask ? "Edit Task" : "Create New Task"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Task Title"
            value={formData.title}
            onChange={e => setFormData({ ...formData, title: e.target.value })}
            required
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
              rows={3}
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Due Date"
              type="date"
              value={formData.dueDate}
              onChange={e => setFormData({ ...formData, dueDate: e.target.value })}
              required
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
              <select
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
                value={formData.priority}
                onChange={e => setFormData({ ...formData, priority: e.target.value })}
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={loading}>{editingTask ? "Update Task" : "Create Task"}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};