import React from 'react';
import { Calendar, dateFnsLocalizer, Views } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { enUS } from 'date-fns/locale';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { Appointment, Patient } from '../types';
import { Plus } from 'lucide-react';

const locales = {
  'en-US': enUS,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

interface CalendarViewProps {
  appointments: Appointment[];
  patients: Patient[];
  onSelectEvent: (id: string) => void;
  onSelectSlot: (slot: { start: Date; end: Date }) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ 
  appointments, 
  patients, 
  onSelectEvent,
  onSelectSlot
}) => {
  const events = appointments.map(apt => {
    const patient = patients.find(p => p.id === apt.patientId);
    const start = new Date(apt.dateTime);
    const end = new Date(start.getTime() + apt.durationMinutes * 60000);
    
    return {
      id: apt.id,
      title: `${patient?.fullName || 'Unknown'} - ${apt.type.replace('_', ' ')}`,
      start,
      end,
      resource: apt,
    };
  });

  const eventStyleGetter = (event: any) => {
    const type = event.resource.type;
    let backgroundColor = '#0D7377'; // Default primary
    
    if (type === 'emergency') backgroundColor = '#ef4444'; // Red
    if (type === 'consultation') backgroundColor = '#3b82f6'; // Blue
    if (type === 'procedure') backgroundColor = '#8b5cf6'; // Violet
    if (type === 'cleaning') backgroundColor = '#10b981'; // Emerald
    
    return {
      style: {
        backgroundColor,
        borderRadius: '6px',
        opacity: 0.8,
        color: 'white',
        border: 'none',
        display: 'block',
      }
    };
  };

  return (
    <div className="h-full flex flex-col space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold">Calendar</h1>
          <p className="text-text-muted mt-1">Manage your appointments and availability.</p>
        </div>
        <button 
          onClick={() => onSelectSlot({ start: new Date(), end: new Date() })}
          className="btn-primary flex items-center gap-2 shadow-lg shadow-primary/20"
        >
          <Plus size={20} />
          New Appointment
        </button>
      </header>

      <div className="card flex-1 p-6 overflow-hidden">
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          style={{ height: '100%' }}
          onSelectEvent={(e) => onSelectEvent(e.id)}
          onSelectSlot={onSelectSlot}
          selectable
          views={[Views.MONTH, Views.WEEK, Views.DAY]}
          defaultView={Views.WEEK}
          eventPropGetter={eventStyleGetter}
          step={15}
          timeslots={4}
        />
      </div>
    </div>
  );
};
