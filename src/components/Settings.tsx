import React from 'react';
import { 
  Settings as SettingsIcon, 
  User, 
  Building2, 
  Clock, 
  Bell, 
  Sparkles,
  Globe,
  Shield,
  Save
} from 'lucide-react';
import { Doctor } from '../types';
import { toast } from 'sonner';

interface SettingsProps {
  doctor: Doctor;
  onSave: (data: Partial<Doctor>) => void;
}

export const Settings: React.FC<SettingsProps> = ({ doctor, onSave }) => {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header>
        <h1 className="text-3xl font-display font-bold">Settings</h1>
        <p className="text-text-muted mt-1">Manage your practice information and preferences.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-2">
          <h2 className="font-bold text-lg">Practice Profile</h2>
          <p className="text-sm text-text-muted">Update your clinic details and specialty.</p>
        </div>
        <div className="md:col-span-2 card p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">Doctor Name</label>
              <input 
                type="text" 
                defaultValue={doctor.name}
                className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">Clinic Name</label>
              <input 
                type="text" 
                defaultValue={doctor.clinicName}
                className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">Specialty</label>
              <select className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white">
                <option value="dental">Dental</option>
                <option value="medical">Medical</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">Timezone</label>
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input 
                  type="text" 
                  defaultValue={doctor.timezone}
                  className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="font-bold text-lg">Working Hours</h2>
          <p className="text-sm text-text-muted">Set your weekly availability.</p>
        </div>
        <div className="md:col-span-2 card p-6 space-y-4">
          {Object.entries(doctor.workingHours).map(([day, hours]) => (
            <div key={day} className="flex items-center justify-between py-2 border-b border-border last:border-0">
              <div className="flex items-center gap-4">
                <div className="w-12 capitalize font-medium">{day}</div>
                <div className="flex items-center gap-2">
                  <input 
                    type="time" 
                    defaultValue={hours.start}
                    className="px-2 py-1 border border-border rounded text-sm outline-none"
                  />
                  <span className="text-text-muted">-</span>
                  <input 
                    type="time" 
                    defaultValue={hours.end}
                    className="px-2 py-1 border border-border rounded text-sm outline-none"
                  />
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked={hours.active} className="sr-only peer" />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <h2 className="font-bold text-lg">API Configuration</h2>
          <p className="text-sm text-text-muted">Securely manage your Google Gemini API key to protect your practice's data.</p>
        </div>
        <div className="md:col-span-2 card p-6 space-y-6">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between p-4 bg-primary/5 rounded-xl border border-primary/10">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 text-primary rounded-lg">
                  <Sparkles size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold">Google Gemini API Key</p>
                  <p className="text-xs text-text-muted">Required for AI summaries and smart checklists.</p>
                </div>
              </div>
              <button 
                onClick={async () => {
                  try {
                    // @ts-ignore
                    await window.aistudio.openSelectKey();
                    toast.success('API Key configuration opened');
                  } catch (e) {
                    toast.error('Failed to open key configuration');
                  }
                }}
                className="btn-primary text-xs py-2 px-4"
              >
                Configure Key
              </button>
            </div>
            <div className="flex items-center gap-2 text-xs text-text-muted">
              <Shield size={14} className="text-primary" />
              <span>Your key is stored securely and never shared.</span>
              <a 
                href="https://aistudio.google.com/app/apikey" 
                target="_blank" 
                rel="noopener noreferrer"
                className="ml-auto text-primary hover:underline flex items-center gap-1"
              >
                Get your key here
                <Globe size={12} />
              </a>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="font-bold text-lg">AI Preferences</h2>
          <p className="text-sm text-text-muted">Configure how the AI interacts with patients.</p>
        </div>
        <div className="md:col-span-2 card p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-text-muted mb-1">Message Tone</label>
            <div className="flex gap-4">
              {['Formal', 'Friendly', 'Professional'].map((tone) => (
                <label key={tone} className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="tone" defaultChecked={tone === 'Professional'} className="text-primary focus:ring-primary" />
                  <span className="text-sm">{tone}</span>
                </label>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-text-muted mb-1">Primary Language</label>
            <select className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white">
              <option value="en">English</option>
              <option value="es">Spanish</option>
            </select>
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <button className="btn-primary flex items-center gap-2 px-12 py-3 shadow-lg shadow-primary/20">
          <Save size={20} />
          Save Changes
        </button>
      </div>
    </div>
  );
};
