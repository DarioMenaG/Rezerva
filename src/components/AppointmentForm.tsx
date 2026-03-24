import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  X, 
  Calendar as CalendarIcon, 
  Clock, 
  User, 
  FileText, 
  Sparkles,
  Loader2,
  Check
} from 'lucide-react';
import { Patient, AppointmentType, DocumentType } from '../types';
import { geminiService } from '../services/geminiService';
import { toast } from 'sonner';

interface AppointmentFormProps {
  patients: Patient[];
  initialPatientId?: string;
  onClose: () => void;
  onSubmit: (data: any) => void;
}

export const AppointmentForm: React.FC<AppointmentFormProps> = ({ 
  patients, 
  initialPatientId, 
  onClose, 
  onSubmit 
}) => {
  const [patientId, setPatientId] = useState(initialPatientId || '');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [type, setType] = useState<AppointmentType>('consultation');
  const [duration, setDuration] = useState(30);
  const [complaint, setComplaint] = useState('');
  const [checklist, setChecklist] = useState<DocumentType[]>([]);
  const [loadingChecklist, setLoadingChecklist] = useState(false);

  useEffect(() => {
    if (patientId && type) {
      const generateChecklist = async () => {
        setLoadingChecklist(true);
        const patient = patients.find(p => p.id === patientId);
        const isNew = !patient; // Simplified for demo
        const res = await geminiService.generateDocumentChecklist(type, isNew, complaint);
        setChecklist(res);
        setLoadingChecklist(false);
      };
      generateChecklist();
    }
  }, [patientId, type, complaint]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId || !date || !time) {
      toast.error('Please fill in all required fields');
      return;
    }
    onSubmit({
      patientId,
      dateTime: `${date}T${time}:00`,
      durationMinutes: duration,
      type,
      status: 'scheduled',
      chiefComplaint: complaint,
      requiredDocuments: checklist,
      submittedDocuments: [],
      notes: ''
    });
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
    >
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col"
      >
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h2 className="text-2xl font-display font-bold">Book Appointment</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-muted mb-1">Select Patient</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <select
                    value={patientId}
                    onChange={(e) => setPatientId(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none appearance-none bg-white"
                  >
                    <option value="">Select a patient...</option>
                    {patients.map(p => (
                      <option key={p.id} value={p.id}>{p.fullName}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-1">Date</label>
                  <div className="relative">
                    <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-1">Time</label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-text-muted mb-1">Appointment Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as AppointmentType)}
                  className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white"
                >
                  <option value="consultation">Consultation</option>
                  <option value="follow_up">Follow Up</option>
                  <option value="procedure">Procedure</option>
                  <option value="cleaning">Cleaning</option>
                  <option value="emergency">Emergency</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-text-muted mb-1">Duration (minutes)</label>
                <input
                  type="number"
                  value={duration}
                  onChange={(e) => setDuration(parseInt(e.target.value))}
                  className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-muted mb-1">Chief Complaint</label>
                <textarea
                  value={complaint}
                  onChange={(e) => setComplaint(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none resize-none"
                  placeholder="Reason for visit..."
                ></textarea>
              </div>

              <div className="card p-4 bg-primary/5 border-primary/20">
                <div className="flex items-center gap-2 mb-3 text-primary">
                  <Sparkles size={18} />
                  <h3 className="text-sm font-bold">AI Smart Checklist</h3>
                </div>
                {loadingChecklist ? (
                  <div className="flex items-center gap-2 text-sm text-text-muted py-4">
                    <Loader2 size={16} className="animate-spin" />
                    <span>Analyzing requirements...</span>
                  </div>
                ) : checklist.length > 0 ? (
                  <div className="space-y-2">
                    {checklist.map((doc) => (
                      <div key={doc} className="flex items-center gap-2 text-sm">
                        <div className="w-5 h-5 rounded bg-primary text-white flex items-center justify-center">
                          <Check size={12} />
                        </div>
                        <span className="capitalize">{doc.replace('_', ' ')}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-text-muted italic">Select a patient and type to generate checklist.</p>
                )}
              </div>
            </div>
          </div>
        </form>

        <div className="p-6 border-t border-border bg-gray-50 flex items-center justify-end gap-3">
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={handleSubmit} className="btn-primary px-8">Confirm Booking</button>
        </div>
      </motion.div>
    </motion.div>
  );
};
