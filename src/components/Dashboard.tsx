import React from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  Calendar as CalendarIcon, 
  FileCheck, 
  TrendingUp,
  Clock,
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Plus,
  Sparkles
} from 'lucide-react';
import { Appointment, Patient, PatientDocument } from '../types';
import { formatDateTime, getInitials, cn } from '../utils';

interface DashboardProps {
  appointments: Appointment[];
  patients: Patient[];
  documents: PatientDocument[];
  onNewAppointment: () => void;
  onViewAppointment: (id: string) => void;
  onSeedData: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  appointments, 
  patients, 
  documents,
  onNewAppointment,
  onViewAppointment,
  onSeedData
}) => {
  const todayAppointments = appointments
    .filter(a => new Date(a.dateTime).toDateString() === new Date().toDateString())
    .sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());

  const pendingDocs = documents.filter(d => d.status === 'pending').length;
  const pendingConfirmations = appointments.filter(a => a.status === 'scheduled').length;

  const stats = [
    { label: "Today's Appointments", value: todayAppointments.length, icon: CalendarIcon, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Pending Confirmations", value: pendingConfirmations, icon: Clock, color: "text-amber-600", bg: "bg-amber-50" },
    { label: "Missing Documents", value: pendingDocs, icon: FileCheck, color: "text-red-600", bg: "bg-red-50" },
    { label: "Total Patients", value: patients.length, icon: Users, color: "text-primary", bg: "bg-primary/10" },
  ];

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold">Dashboard</h1>
          <p className="text-text-muted mt-1">Welcome back, here's what's happening today.</p>
        </div>
        <div className="flex items-center gap-3">
          {patients.length === 0 && (
            <button 
              onClick={onSeedData}
              className="btn-secondary flex items-center gap-2"
            >
              <Sparkles size={18} className="text-primary" />
              Seed Sample Data
            </button>
          )}
          <button 
            onClick={onNewAppointment}
            className="btn-primary flex items-center gap-2 shadow-lg shadow-primary/20"
          >
            <Plus size={20} />
            New Appointment
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div 
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="card p-6 flex items-center gap-4"
          >
            <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", stat.bg, stat.color)}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-sm text-text-muted font-medium">{stat.label}</p>
              <p className="text-2xl font-bold">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Today's Schedule</h2>
            <button className="text-sm text-primary font-medium hover:underline">View All</button>
          </div>
          
          <div className="space-y-3">
            {todayAppointments.length > 0 ? todayAppointments.map((apt, i) => {
              const patient = patients.find(p => p.id === apt.patientId);
              const missingDocs = apt.requiredDocuments.length - apt.submittedDocuments.length;
              
              return (
                <motion.div 
                  key={apt.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => onViewAppointment(apt.id)}
                  className="card p-4 flex items-center gap-4 hover:border-primary/50 transition-all cursor-pointer group"
                >
                  <div className="w-16 text-center border-r border-border pr-4">
                    <p className="text-sm font-bold">{new Date(apt.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    <p className="text-[10px] text-text-muted uppercase font-bold">{apt.durationMinutes}m</p>
                  </div>
                  
                  <div className="flex-1 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-sm font-bold text-text-muted">
                      {patient ? getInitials(patient.fullName) : '?'}
                    </div>
                    <div>
                      <p className="font-semibold group-hover:text-primary transition-colors">{patient?.fullName || 'Unknown Patient'}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className={cn(
                          "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase",
                          apt.type === 'emergency' ? "bg-red-100 text-red-700" : "bg-blue-100 text-blue-700"
                        )}>
                          {apt.type.replace('_', ' ')}
                        </span>
                        <span className="text-xs text-text-muted truncate max-w-[200px]">{apt.chiefComplaint}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5">
                      {missingDocs === 0 ? (
                        <div className="flex items-center gap-1 text-green-600 text-xs font-bold">
                          <CheckCircle2 size={14} />
                          <span>Docs Complete</span>
                        </div>
                      ) : (
                        <div className={cn(
                          "flex items-center gap-1 text-xs font-bold",
                          missingDocs > 2 ? "text-red-600" : "text-amber-600"
                        )}>
                          <AlertCircle size={14} />
                          <span>{missingDocs} Missing</span>
                        </div>
                      )}
                    </div>
                    <ChevronRight size={18} className="text-gray-300 group-hover:text-primary transition-colors" />
                  </div>
                </motion.div>
              );
            }) : (
              <div className="card p-12 text-center text-text-muted">
                <CalendarIcon size={48} className="mx-auto mb-4 opacity-20" />
                <p>No appointments scheduled for today.</p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Upcoming Alerts</h2>
          <div className="card divide-y divide-border overflow-hidden">
            {documents.filter(d => d.status === 'pending').slice(0, 5).map((doc, i) => {
              const patient = patients.find(p => p.id === doc.patientId);
              return (
                <div key={doc.id} className="p-4 hover:bg-gray-50 transition-colors cursor-pointer">
                  <div className="flex items-start gap-3">
                    <div className="mt-1 p-1.5 bg-amber-50 text-amber-600 rounded-lg">
                      <AlertCircle size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Missing {doc.type.replace('_', ' ')}</p>
                      <p className="text-xs text-text-muted mt-0.5">{patient?.fullName}</p>
                      <p className="text-[10px] text-red-500 font-bold mt-1 uppercase">Due {doc.dueBefore ? formatDateTime(doc.dueBefore) : 'ASAP'}</p>
                    </div>
                  </div>
                </div>
              );
            })}
            {pendingDocs === 0 && (
              <div className="p-8 text-center text-text-muted text-sm">
                No urgent alerts at this time.
              </div>
            )}
          </div>

          <div className="card p-6 bg-primary text-white">
            <div className="flex items-center gap-3 mb-4">
              <TrendingUp size={24} />
              <h3 className="font-bold">AI Insights</h3>
            </div>
            <p className="text-sm opacity-90 leading-relaxed">
              You have 3 patients missing critical documentation for tomorrow's procedures. 
              Would you like me to draft reminders for them?
            </p>
            <button className="w-full mt-4 bg-white text-primary py-2 rounded-lg text-sm font-bold hover:bg-opacity-90 transition-opacity">
              Draft All Reminders
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
