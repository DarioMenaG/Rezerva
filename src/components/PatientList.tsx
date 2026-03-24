import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Search, 
  UserPlus, 
  MoreVertical, 
  Phone, 
  Mail, 
  Calendar as CalendarIcon,
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Filter,
  Users
} from 'lucide-react';
import { Patient, Appointment, PatientDocument } from '../types';
import { getInitials, cn } from '../utils';

interface PatientListProps {
  patients: Patient[];
  appointments: Appointment[];
  documents: PatientDocument[];
  onSelectPatient: (id: string) => void;
  onAddPatient: () => void;
}

export const PatientList: React.FC<PatientListProps> = ({ 
  patients, 
  appointments, 
  documents,
  onSelectPatient,
  onAddPatient
}) => {
  const [search, setSearch] = useState('');

  const filteredPatients = patients.filter(p => 
    p.fullName.toLowerCase().includes(search.toLowerCase()) ||
    p.email.toLowerCase().includes(search.toLowerCase()) ||
    p.phone.includes(search)
  );

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold">Patients</h1>
          <p className="text-text-muted mt-1">Manage your patient records and history.</p>
        </div>
        <button 
          onClick={onAddPatient}
          className="btn-primary flex items-center gap-2 shadow-lg shadow-primary/20"
        >
          <UserPlus size={20} />
          Add Patient
        </button>
      </header>

      <div className="card p-4 flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
          />
        </div>
        <button className="btn-secondary flex items-center gap-2">
          <Filter size={18} />
          Filters
        </button>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-border">
            <tr>
              <th className="px-6 py-4 text-xs font-bold uppercase text-text-muted tracking-wider">Patient</th>
              <th className="px-6 py-4 text-xs font-bold uppercase text-text-muted tracking-wider">Contact</th>
              <th className="px-6 py-4 text-xs font-bold uppercase text-text-muted tracking-wider">Last Visit</th>
              <th className="px-6 py-4 text-xs font-bold uppercase text-text-muted tracking-wider">Doc Status</th>
              <th className="px-6 py-4 text-xs font-bold uppercase text-text-muted tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredPatients.map((patient, i) => {
              const patientAppointments = appointments
                .filter(a => a.patientId === patient.id)
                .sort((a, b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime());
              
              const lastVisit = patientAppointments[0];
              const patientDocs = documents.filter(d => d.patientId === patient.id);
              const missingDocs = patientDocs.filter(d => d.status === 'pending').length;

              return (
                <motion.tr 
                  key={patient.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => onSelectPatient(patient.id)}
                  className="hover:bg-gray-50 transition-colors cursor-pointer group"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                        {getInitials(patient.fullName)}
                      </div>
                      <div>
                        <p className="font-semibold group-hover:text-primary transition-colors">{patient.fullName}</p>
                        <p className="text-xs text-text-muted">DOB: {patient.dob}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-text-muted">
                        <Phone size={12} />
                        <span>{patient.phone}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-text-muted">
                        <Mail size={12} />
                        <span>{patient.email}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {lastVisit ? (
                      <div>
                        <p className="text-sm font-medium">{new Date(lastVisit.dateTime).toLocaleDateString()}</p>
                        <p className="text-[10px] text-text-muted uppercase font-bold">{lastVisit.type.replace('_', ' ')}</p>
                      </div>
                    ) : (
                      <span className="text-xs text-text-muted italic">No visits yet</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {missingDocs === 0 ? (
                      <div className="flex items-center gap-1.5 text-green-600 text-xs font-bold">
                        <CheckCircle2 size={14} />
                        <span>Complete</span>
                      </div>
                    ) : (
                      <div className={cn(
                        "flex items-center gap-1.5 text-xs font-bold",
                        missingDocs > 2 ? "text-red-600" : "text-amber-600"
                      )}>
                        <AlertCircle size={14} />
                        <span>{missingDocs} Missing</span>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <ChevronRight size={18} className="text-text-muted group-hover:text-primary" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
        {filteredPatients.length === 0 && (
          <div className="p-12 text-center text-text-muted">
            <Users size={48} className="mx-auto mb-4 opacity-20" />
            <p>No patients found matching your search.</p>
          </div>
        )}
      </div>
    </div>
  );
};
