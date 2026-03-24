import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Bell, 
  Search, 
  Filter, 
  Send, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  MessageSquare,
  Sparkles,
  ChevronRight,
  Mail,
  Smartphone,
  MessageCircle
} from 'lucide-react';
import { Patient, Notification } from '../types';
import { cn, formatDateTime } from '../utils';

interface NotificationsCenterProps {
  notifications: Notification[];
  patients: Patient[];
  onResend: (id: string) => void;
  onNewNotification: () => void;
}

export const NotificationsCenter: React.FC<NotificationsCenterProps> = ({ 
  notifications, 
  patients, 
  onResend,
  onNewNotification
}) => {
  const [search, setSearch] = useState('');

  const filteredNotifications = notifications.filter(n => {
    const patient = patients.find(p => p.id === n.patientId);
    return patient?.fullName.toLowerCase().includes(search.toLowerCase()) || 
           n.messageContent.toLowerCase().includes(search.toLowerCase());
  });

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case 'email': return <Mail size={16} />;
      case 'sms': return <Smartphone size={16} />;
      case 'whatsapp': return <MessageCircle size={16} />;
      default: return <Bell size={16} />;
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold">Notifications Center</h1>
          <p className="text-text-muted mt-1">Monitor and manage patient communications.</p>
        </div>
        <button 
          onClick={onNewNotification}
          className="btn-primary flex items-center gap-2 shadow-lg shadow-primary/20"
        >
          <MessageSquare size={20} />
          New Notification
        </button>
      </header>

      <div className="card p-4 flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search by patient or message content..."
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

      <div className="grid grid-cols-1 gap-4">
        {filteredNotifications.map((notification, i) => {
          const patient = patients.find(p => p.id === notification.patientId);
          return (
            <motion.div 
              key={notification.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="card p-6 flex items-start gap-6 hover:border-primary/50 transition-all group"
            >
              <div className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center shrink-0",
                notification.status === 'sent' ? "bg-green-50 text-green-600" : "bg-amber-50 text-amber-600"
              )}>
                {getChannelIcon(notification.channel)}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-text-main">{patient?.fullName}</span>
                    <span className="text-text-muted">•</span>
                    <span className="text-xs font-bold uppercase text-text-muted">{notification.type.replace('_', ' ')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={cn(
                      "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase",
                      notification.status === 'sent' ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
                    )}>
                      {notification.status}
                    </span>
                    <span className="text-[10px] text-text-muted font-bold uppercase">
                      {notification.sentAt ? formatDateTime(notification.sentAt) : `Scheduled: ${formatDateTime(notification.scheduledFor)}`}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-text-muted leading-relaxed line-clamp-2 italic">
                  "{notification.messageContent}"
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button 
                  onClick={() => onResend(notification.id)}
                  className="p-2 hover:bg-primary/10 text-primary rounded-lg transition-colors"
                  title="Resend"
                >
                  <Send size={18} />
                </button>
                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-text-muted">
                  <ChevronRight size={18} />
                </button>
              </div>
            </motion.div>
          );
        })}
        {filteredNotifications.length === 0 && (
          <div className="card p-12 text-center text-text-muted">
            <Bell size={48} className="mx-auto mb-4 opacity-20" />
            <p>No notifications found.</p>
          </div>
        )}
      </div>
    </div>
  );
};
