import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  FileText, 
  Search, 
  Filter, 
  CheckCircle2, 
  XCircle, 
  Eye, 
  Download, 
  MoreVertical,
  AlertCircle,
  Clock
} from 'lucide-react';
import { Patient, PatientDocument } from '../types';
import { cn, formatDateTime } from '../utils';

interface DocumentHubProps {
  documents: PatientDocument[];
  patients: Patient[];
  onVerify: (id: string) => void;
  onReject: (id: string) => void;
}

export const DocumentHub: React.FC<DocumentHubProps> = ({ 
  documents, 
  patients, 
  onVerify, 
  onReject 
}) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<string>('all');

  const filteredDocs = documents.filter(doc => {
    const patient = patients.find(p => p.id === doc.patientId);
    const matchesSearch = patient?.fullName.toLowerCase().includes(search.toLowerCase()) || 
                          doc.type.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || doc.status === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold">Document Hub</h1>
          <p className="text-text-muted mt-1">Review and verify patient documentation.</p>
        </div>
      </header>

      <div className="card p-4 flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search by patient or document type..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
          />
        </div>
        <select 
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="btn-secondary px-4 py-2 outline-none bg-white"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="uploaded">Uploaded</option>
          <option value="verified">Verified</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-border">
            <tr>
              <th className="px-6 py-4 text-xs font-bold uppercase text-text-muted tracking-wider">Document</th>
              <th className="px-6 py-4 text-xs font-bold uppercase text-text-muted tracking-wider">Patient</th>
              <th className="px-6 py-4 text-xs font-bold uppercase text-text-muted tracking-wider">Due Date</th>
              <th className="px-6 py-4 text-xs font-bold uppercase text-text-muted tracking-wider">Status</th>
              <th className="px-6 py-4 text-xs font-bold uppercase text-text-muted tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredDocs.map((doc, i) => {
              const patient = patients.find(p => p.id === doc.patientId);
              return (
                <motion.tr 
                  key={doc.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="hover:bg-gray-50 transition-colors group"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-gray-100 rounded-lg text-text-muted">
                        <FileText size={18} />
                      </div>
                      <span className="font-semibold">{doc.type.replace('_', ' ')}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium">{patient?.fullName}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1.5 text-xs text-text-muted">
                      <Clock size={14} />
                      <span>{doc.dueBefore ? formatDateTime(doc.dueBefore) : 'No deadline'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2 py-1 rounded-full text-[10px] font-bold uppercase",
                      doc.status === 'verified' ? "bg-green-100 text-green-700" :
                      doc.status === 'pending' ? "bg-amber-100 text-amber-700" :
                      doc.status === 'uploaded' ? "bg-blue-100 text-blue-700" :
                      "bg-red-100 text-red-700"
                    )}>
                      {doc.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {doc.status === 'uploaded' && (
                        <>
                          <button 
                            onClick={() => onVerify(doc.id)}
                            className="p-2 hover:bg-green-50 text-green-600 rounded-lg transition-colors"
                            title="Verify"
                          >
                            <CheckCircle2 size={18} />
                          </button>
                          <button 
                            onClick={() => onReject(doc.id)}
                            className="p-2 hover:bg-red-50 text-red-600 rounded-lg transition-colors"
                            title="Reject"
                          >
                            <XCircle size={18} />
                          </button>
                        </>
                      )}
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-text-muted">
                        <Eye size={18} />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
        {filteredDocs.length === 0 && (
          <div className="p-12 text-center text-text-muted">
            <FileText size={48} className="mx-auto mb-4 opacity-20" />
            <p>No documents found matching your criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
};
