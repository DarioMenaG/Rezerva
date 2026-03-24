import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Phone, 
  Mail, 
  Calendar as CalendarIcon, 
  FileText, 
  Plus, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  ChevronRight,
  Sparkles,
  MessageSquare,
  Upload
} from 'lucide-react';
import { Patient, Appointment, PatientDocument } from '../types';
import { getInitials, cn, formatDateTime } from '../utils';
import { geminiService } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

interface PatientProfileProps {
  patient: Patient;
  appointments: Appointment[];
  documents: PatientDocument[];
  onNewAppointment: (patientId: string) => void;
  onViewAppointment: (id: string) => void;
  onUploadDocument: (patientId: string, docType: string) => void;
}

export const PatientProfile: React.FC<PatientProfileProps> = ({ 
  patient, 
  appointments, 
  documents,
  onNewAppointment,
  onViewAppointment,
  onUploadDocument
}) => {
  const [summary, setSummary] = useState<string>('');
  const [loadingSummary, setLoadingSummary] = useState(false);

  const patientAppointments = appointments
    .filter(a => a.patientId === patient.id)
    .sort((a, b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime());

  const patientDocs = documents.filter(d => d.patientId === patient.id);

  useEffect(() => {
    const fetchSummary = async () => {
      if (patientAppointments.length === 0) return;
      setLoadingSummary(true);
      const history = patientAppointments
        .map(a => `${new Date(a.dateTime).toLocaleDateString()}: ${a.type} - ${a.chiefComplaint}. Notes: ${a.notes}`)
        .join('\n');
      const res = await geminiService.summarizePatient(history);
      setSummary(res);
      setLoadingSummary(false);
    };
    fetchSummary();
  }, [patient.id]);

  return (
    <div className="space-y-8">
      <header className="flex items-start justify-between">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-2xl bg-primary text-white flex items-center justify-center text-3xl font-bold shadow-lg shadow-primary/20">
            {getInitials(patient.fullName)}
          </div>
          <div>
            <h1 className="text-3xl font-display font-bold">{patient.fullName}</h1>
            <div className="flex items-center gap-4 mt-2 text-text-muted">
              <div className="flex items-center gap-1.5 text-sm">
                <Phone size={14} />
                <span>{patient.phone}</span>
              </div>
              <div className="flex items-center gap-1.5 text-sm">
                <Mail size={14} />
                <span>{patient.email}</span>
              </div>
              <div className="flex items-center gap-1.5 text-sm">
                <CalendarIcon size={14} />
                <span>DOB: {patient.dob}</span>
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn-secondary flex items-center gap-2">
            <MessageSquare size={18} />
            Message
          </button>
          <button 
            onClick={() => onNewAppointment(patient.id)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={18} />
            Book Appointment
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <section className="card p-6 bg-gradient-to-br from-primary/5 to-transparent border-primary/20">
            <div className="flex items-center gap-2 mb-4 text-primary">
              <Sparkles size={20} />
              <h2 className="text-lg font-bold">AI Patient Summary</h2>
            </div>
            {loadingSummary ? (
              <div className="animate-pulse space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-full"></div>
                <div className="h-4 bg-gray-200 rounded w-5/6"></div>
              </div>
            ) : summary ? (
              <div className="prose prose-sm max-w-none text-text-main">
                <ReactMarkdown>{summary}</ReactMarkdown>
              </div>
            ) : (
              <p className="text-sm text-text-muted italic">No visit history to summarize yet.</p>
            )}
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-semibold">Appointment History</h2>
            <div className="space-y-3">
              {patientAppointments.map((apt, i) => (
                <motion.div 
                  key={apt.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => onViewAppointment(apt.id)}
                  className="card p-4 flex items-center gap-4 hover:border-primary/50 transition-all cursor-pointer group"
                >
                  <div className="w-16 text-center border-r border-border pr-4">
                    <p className="text-sm font-bold">{new Date(apt.dateTime).toLocaleDateString([], { month: 'short', day: 'numeric' })}</p>
                    <p className="text-[10px] text-text-muted uppercase font-bold">{new Date(apt.dateTime).getFullYear()}</p>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase",
                        apt.status === 'completed' ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"
                      )}>
                        {apt.status}
                      </span>
                      <p className="font-semibold">{apt.type.replace('_', ' ')}</p>
                    </div>
                    <p className="text-xs text-text-muted mt-1 truncate">{apt.chiefComplaint}</p>
                  </div>
                  <ChevronRight size={18} className="text-gray-300 group-hover:text-primary transition-colors" />
                </motion.div>
              ))}
              {patientAppointments.length === 0 && (
                <div className="card p-12 text-center text-text-muted">
                  <p>No appointments found for this patient.</p>
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="space-y-8">
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Documents</h2>
              <button className="text-sm text-primary font-medium hover:underline">View All</button>
            </div>
            <div className="card divide-y divide-border overflow-hidden">
              {patientDocs.map((doc) => (
                <div key={doc.id} className="p-4 flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "p-2 rounded-lg",
                      doc.status === 'uploaded' ? "bg-green-50 text-green-600" : "bg-amber-50 text-amber-600"
                    )}>
                      <FileText size={18} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{doc.type.replace('_', ' ')}</p>
                      <p className="text-[10px] text-text-muted uppercase font-bold">{doc.status}</p>
                    </div>
                  </div>
                  {doc.status === 'pending' ? (
                    <button 
                      onClick={() => onUploadDocument(patient.id, doc.type)}
                      className="p-2 hover:bg-primary/10 text-primary rounded-lg transition-colors"
                    >
                      <Upload size={16} />
                    </button>
                  ) : (
                    <CheckCircle2 size={16} className="text-green-600" />
                  )}
                </div>
              ))}
              {patientDocs.length === 0 && (
                <div className="p-8 text-center text-text-muted text-sm">
                  No documents requested yet.
                </div>
              )}
            </div>
          </section>

          <section className="card p-6 space-y-4">
            <h3 className="font-bold">Patient Notes</h3>
            <p className="text-sm text-text-muted leading-relaxed">
              {patient.notes || 'No additional notes provided.'}
            </p>
            <button className="w-full btn-secondary text-sm">Edit Notes</button>
          </section>
        </div>
      </div>
    </div>
  );
};
