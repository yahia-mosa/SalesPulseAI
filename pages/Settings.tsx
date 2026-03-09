import React, { useState, useRef } from 'react';
import { useAuth } from '../services/authService';
import { Button } from '../components/UI/Button';
import { Input } from '../components/UI/Input';
import { Modal } from '../components/UI/Modal';
import { User, Mail, Shield, Bell, Save, Camera, Lock, Eye, EyeOff } from 'lucide-react';

export const Settings: React.FC = () => {
  const { user, updateProfile, changePassword } = useAuth();
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Profile Form State
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    role: user?.role || 'Admin', // Read only
    avatar: user?.avatar || '',
    notifications: user?.notifications || {
        emailDeals: true,
        emailTasks: true
    }
  });

  // Password Change State
  const [isPassModalOpen, setIsPassModalOpen] = useState(false);
  const [passData, setPassData] = useState({ current: '', new: '', confirm: '' });
  const [passLoading, setPassLoading] = useState(false);
  const [passError, setPassError] = useState<string | null>(null);
  const [showPass, setShowPass] = useState({ current: false, new: false });

  // File Input Ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMessage(null);
    
    try {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 800));
        
        await updateProfile({
            firstName: formData.firstName,
            lastName: formData.lastName,
            email: formData.email,
            avatar: formData.avatar,
            notifications: formData.notifications
        });
        setSuccessMessage("Profile updated successfully");
        
        // Clear message after 3 seconds
        setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
        console.error("Failed to update profile");
    } finally {
        setLoading(false);
    }
  };

  const handleAvatarClick = () => {
      fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              const base64String = reader.result as string;
              setFormData(prev => ({ ...prev, avatar: base64String }));
          };
          reader.readAsDataURL(file);
      }
  };

  const toggleNotification = (key: keyof typeof formData.notifications) => {
      setFormData(prev => ({
          ...prev,
          notifications: {
              ...prev.notifications,
              [key]: !prev.notifications[key]
          }
      }));
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setPassError(null);
      
      if (passData.new !== passData.confirm) {
          setPassError("New passwords do not match.");
          return;
      }

      if (passData.new.length < 6) {
          setPassError("Password must be at least 6 characters.");
          return;
      }

      setPassLoading(true);
      const success = await changePassword(passData.current, passData.new);
      
      if (success) {
          setIsPassModalOpen(false);
          setPassData({ current: '', new: '', confirm: '' });
          setSuccessMessage("Password changed successfully.");
          setTimeout(() => setSuccessMessage(null), 3000);
      } else {
          setPassError("Incorrect current password.");
      }
      setPassLoading(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Account Settings</h1>
        <p className="text-slate-500 mt-1">Manage your profile information and security preferences.</p>
      </div>

      {successMessage && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm flex items-center">
              <span className="font-medium">Success!</span> <span className="ml-1">{successMessage}</span>
          </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Profile Section */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center gap-3">
                <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
                    <User size={20} />
                </div>
                <div>
                    <h2 className="font-semibold text-slate-900">Profile Information</h2>
                    <p className="text-xs text-slate-500">Update your public profile and details</p>
                </div>
            </div>
            
            <div className="p-6 space-y-6">
                <div className="flex items-center gap-6">
                    <div className="relative group cursor-pointer" onClick={handleAvatarClick}>
                        <div className="h-20 w-20 rounded-full bg-slate-100 border-2 border-white shadow-md flex items-center justify-center text-slate-400 text-2xl font-bold overflow-hidden">
                            {formData.avatar ? (
                                <img src={formData.avatar} alt="Avatar" className="h-full w-full object-cover" />
                            ) : (
                                <span>{formData.firstName?.[0]}{formData.lastName?.[0]}</span>
                            )}
                        </div>
                        <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Camera size={20} className="text-white" />
                        </div>
                        <button type="button" className="absolute bottom-0 right-0 p-1.5 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 shadow-sm z-10" title="Change Avatar">
                            <Camera size={14} />
                        </button>
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            className="hidden" 
                            accept="image/*"
                            onChange={handleFileChange}
                        />
                    </div>
                    <div>
                        <h3 className="font-medium text-slate-900">{formData.firstName} {formData.lastName}</h3>
                        <p className="text-sm text-slate-500">{formData.role}</p>
                        <p className="text-xs text-slate-400 mt-1">Click image to upload new photo</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input 
                        label="First Name"
                        value={formData.firstName}
                        onChange={e => setFormData({...formData, firstName: e.target.value})}
                    />
                    <Input 
                        label="Last Name"
                        value={formData.lastName}
                        onChange={e => setFormData({...formData, lastName: e.target.value})}
                    />
                    <div className="md:col-span-2">
                         <Input 
                            label="Email Address"
                            type="email"
                            icon={<Mail size={16} />}
                            value={formData.email}
                            onChange={e => setFormData({...formData, email: e.target.value})}
                        />
                    </div>
                </div>
            </div>
        </div>

        {/* Security Section */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
             <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center gap-3">
                <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
                    <Shield size={20} />
                </div>
                <div>
                    <h2 className="font-semibold text-slate-900">Security</h2>
                    <p className="text-xs text-slate-500">Manage your password and authentication</p>
                </div>
            </div>
            <div className="p-6">
                 <div className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
                     <div className="flex items-center gap-3">
                         <div className="p-2 bg-slate-100 rounded-full text-slate-600">
                             <Lock size={18} />
                         </div>
                         <div>
                             <p className="font-medium text-slate-900">Password</p>
                             <p className="text-xs text-slate-500">Last changed 3 months ago</p>
                         </div>
                     </div>
                     <Button type="button" variant="outline" className="text-xs h-8" onClick={() => setIsPassModalOpen(true)}>Change Password</Button>
                 </div>
            </div>
        </div>

        {/* Notifications Section */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
             <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center gap-3">
                <div className="p-2 bg-amber-100 text-amber-600 rounded-lg">
                    <Bell size={20} />
                </div>
                <div>
                    <h2 className="font-semibold text-slate-900">Notifications</h2>
                    <p className="text-xs text-slate-500">Choose what you want to be notified about</p>
                </div>
            </div>
            <div className="p-6 space-y-4">
                 <div className="flex items-center justify-between">
                     <span className="text-sm text-slate-700">Email me about new deals</span>
                     <button 
                        type="button"
                        onClick={() => toggleNotification('emailDeals')}
                        className={`w-10 h-5 rounded-full relative transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${formData.notifications.emailDeals ? 'bg-indigo-600' : 'bg-slate-300'}`}
                     >
                         <div className={`absolute top-1 h-3 w-3 bg-white rounded-full shadow-sm transition-all duration-200 ${formData.notifications.emailDeals ? 'left-[calc(100%-16px)]' : 'left-1'}`}></div>
                     </button>
                 </div>
                 <div className="flex items-center justify-between">
                     <span className="text-sm text-slate-700">Email me about task reminders</span>
                     <button 
                        type="button"
                        onClick={() => toggleNotification('emailTasks')}
                        className={`w-10 h-5 rounded-full relative transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${formData.notifications.emailTasks ? 'bg-indigo-600' : 'bg-slate-300'}`}
                     >
                         <div className={`absolute top-1 h-3 w-3 bg-white rounded-full shadow-sm transition-all duration-200 ${formData.notifications.emailTasks ? 'left-[calc(100%-16px)]' : 'left-1'}`}></div>
                     </button>
                 </div>
            </div>
        </div>

        <div className="flex justify-end gap-3 pt-4">
             <Button type="button" variant="ghost">Cancel</Button>
             <Button type="submit" isLoading={loading} icon={<Save size={16} />}>Save Changes</Button>
        </div>
      </form>

      {/* Password Change Modal */}
      <Modal isOpen={isPassModalOpen} onClose={() => setIsPassModalOpen(false)} title="Change Password">
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
              {passError && <p className="text-sm text-red-600 bg-red-50 p-2 rounded border border-red-200">{passError}</p>}
              
              <Input 
                  label="Current Password"
                  type={showPass.current ? 'text' : 'password'}
                  value={passData.current}
                  onChange={e => setPassData({...passData, current: e.target.value})}
                  required
                  rightElement={
                      <button type="button" onClick={() => setShowPass({...showPass, current: !showPass.current})}>
                          {showPass.current ? <EyeOff size={16} className="text-gray-400" /> : <Eye size={16} className="text-gray-400" />}
                      </button>
                  }
              />

              <Input 
                  label="New Password"
                  type={showPass.new ? 'text' : 'password'}
                  value={passData.new}
                  onChange={e => setPassData({...passData, new: e.target.value})}
                  required
                  rightElement={
                      <button type="button" onClick={() => setShowPass({...showPass, new: !showPass.new})}>
                          {showPass.new ? <EyeOff size={16} className="text-gray-400" /> : <Eye size={16} className="text-gray-400" />}
                      </button>
                  }
              />

              <Input 
                  label="Confirm New Password"
                  type={showPass.new ? 'text' : 'password'}
                  value={passData.confirm}
                  onChange={e => setPassData({...passData, confirm: e.target.value})}
                  required
              />

              <div className="flex justify-end gap-3 mt-6">
                  <Button type="button" variant="outline" onClick={() => setIsPassModalOpen(false)}>Cancel</Button>
                  <Button type="submit" isLoading={passLoading}>Update Password</Button>
              </div>
          </form>
      </Modal>
    </div>
  );
};