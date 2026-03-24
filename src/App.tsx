import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, User, signOut } from 'firebase/auth';
import { 
  collection, 
  onSnapshot, 
  query, 
  where, 
  doc, 
  setDoc, 
  addDoc, 
  updateDoc, 
  getDoc,
  Timestamp,
  orderBy
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { Auth } from './components/Auth';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { CalendarView } from './components/CalendarView';
import { PatientList } from './components/PatientList';
import { PatientProfile } from './components/PatientProfile';
import { AppointmentForm } from './components/AppointmentForm';
import { DocumentHub } from './components/DocumentHub';
import { NotificationsCenter } from './components/NotificationsCenter';
import { Settings } from './components/Settings';
import { Doctor, Patient, Appointment, PatientDocument, Notification } from './types';
import { Toaster, toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [loading, setLoading] = useState(true);

  const [patients, setPatients] = useState<Patient[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [documents, setDocuments] = useState<PatientDocument[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const docRef = doc(db, 'doctors', u.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setDoctor(docSnap.data() as Doctor);
        }
      } else {
        setDoctor(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!user) return;

    const qPatients = query(collection(db, 'patients'), where('authorUid', '==', user.uid));
    const unsubPatients = onSnapshot(qPatients, (snap) => {
      setPatients(snap.docs.map(d => ({ id: d.id, ...d.data() } as Patient)));
    });

    const qAppointments = query(collection(db, 'appointments'), where('authorUid', '==', user.uid));
    const unsubAppointments = onSnapshot(qAppointments, (snap) => {
      setAppointments(snap.docs.map(d => ({ id: d.id, ...d.data() } as Appointment)));
    });

    const qDocs = query(collection(db, 'documents'), where('authorUid', '==', user.uid));
    const unsubDocs = onSnapshot(qDocs, (snap) => {
      setDocuments(snap.docs.map(d => ({ id: d.id, ...d.data() } as PatientDocument)));
    });

    const qNotifs = query(collection(db, 'notifications'), where('authorUid', '==', user.uid));
    const unsubNotifs = onSnapshot(qNotifs, (snap) => {
      setNotifications(snap.docs.map(d => ({ id: d.id, ...d.data() } as Notification)));
    });

    return () => {
      unsubPatients();
      unsubAppointments();
      unsubDocs();
      unsubNotifs();
    };
  }, [user]);

  const handleLogout = async () => {
    await signOut(auth);
    toast.success('Logged out successfully');
  };

  const handleCreateAppointment = async (data: any) => {
    try {
      const docRef = await addDoc(collection(db, 'appointments'), {
        ...data,
        authorUid: user?.uid
      });
      
      // Create pending documents
      for (const type of data.requiredDocuments) {
        await addDoc(collection(db, 'documents'), {
          patientId: data.patientId,
          appointmentId: docRef.id,
          type,
          status: 'pending',
          authorUid: user?.uid,
          dueBefore: data.dateTime
        });
      }

      setShowAppointmentForm(false);
      toast.success('Appointment booked successfully!');
    } catch (e) {
      toast.error('Failed to book appointment');
    }
  };

  const handleAddPatient = async () => {
    // Simple prompt for demo
    const name = prompt('Enter patient full name:');
    if (!name) return;
    try {
      await addDoc(collection(db, 'patients'), {
        fullName: name,
        email: `${name.toLowerCase().replace(' ', '.')}@example.com`,
        phone: '+1 (555) 000-0000',
        dob: '1990-01-01',
        notes: 'New patient',
        createdAt: new Date().toISOString(),
        authorUid: user?.uid
      });
      toast.success('Patient added successfully');
    } catch (e) {
      toast.error('Failed to add patient');
    }
  };

  const seedSampleData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const p1 = await addDoc(collection(db, 'patients'), {
        fullName: 'María García',
        email: 'maria.garcia@example.com',
        phone: '+1 (555) 123-4567',
        dob: '1985-05-12',
        notes: 'Returning patient, regular checkups.',
        createdAt: new Date().toISOString(),
        authorUid: user.uid
      });

      const p2 = await addDoc(collection(db, 'patients'), {
        fullName: 'Carlos Rodríguez',
        email: 'carlos.rod@example.com',
        phone: '+1 (555) 987-6543',
        dob: '1992-11-20',
        notes: 'New patient, referred by Dr. Smith.',
        createdAt: new Date().toISOString(),
        authorUid: user.uid
      });

      const p3 = await addDoc(collection(db, 'patients'), {
        fullName: 'Ana López',
        email: 'ana.lopez@example.com',
        phone: '+1 (555) 444-5555',
        dob: '1978-03-30',
        notes: 'Returning patient, history of root canals.',
        createdAt: new Date().toISOString(),
        authorUid: user.uid
      });

      // Appointments
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);
      const in3Days = new Date(today);
      in3Days.setDate(today.getDate() + 3);

      await addDoc(collection(db, 'appointments'), {
        patientId: p1.id,
        dateTime: new Date(today.setHours(10, 0, 0, 0)).toISOString(),
        durationMinutes: 45,
        type: 'cleaning',
        status: 'confirmed',
        chiefComplaint: 'Regular cleaning',
        requiredDocuments: ['ID', 'insurance_card'],
        submittedDocuments: [],
        notes: '',
        authorUid: user.uid
      });

      await addDoc(collection(db, 'appointments'), {
        patientId: p2.id,
        dateTime: new Date(tomorrow.setHours(14, 30, 0, 0)).toISOString(),
        durationMinutes: 60,
        type: 'consultation',
        status: 'scheduled',
        chiefComplaint: 'Initial consultation',
        requiredDocuments: ['ID', 'insurance_card', 'medical_history'],
        submittedDocuments: [],
        notes: '',
        authorUid: user.uid
      });

      await addDoc(collection(db, 'appointments'), {
        patientId: p3.id,
        dateTime: new Date(in3Days.setHours(11, 0, 0, 0)).toISOString(),
        durationMinutes: 90,
        type: 'procedure',
        status: 'scheduled',
        chiefComplaint: 'Root canal',
        requiredDocuments: ['consent_form'],
        submittedDocuments: [],
        notes: '',
        authorUid: user.uid
      });

      toast.success('Sample data seeded successfully!');
    } catch (e) {
      toast.error('Failed to seed sample data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const checkApiKey = async () => {
      // @ts-ignore
      if (window.aistudio && !(await window.aistudio.hasSelectedApiKey())) {
        toast.info('Please configure your Google Gemini API key in Settings to enable AI features.', {
          duration: 10000,
          action: {
            label: 'Go to Settings',
            onClick: () => setActiveTab('settings')
          }
        });
      }
    };
    if (user) checkApiKey();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-main">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <Auth onAuth={setUser} />
        <Toaster position="top-right" />
      </>
    );
  }

  const renderContent = () => {
    if (selectedPatientId) {
      const patient = patients.find(p => p.id === selectedPatientId);
      if (!patient) return null;
      return (
        <PatientProfile 
          patient={patient}
          appointments={appointments}
          documents={documents}
          onNewAppointment={(pid) => {
            setSelectedPatientId(null);
            setShowAppointmentForm(true);
          }}
          onViewAppointment={(id) => {
            setActiveTab('calendar');
            setSelectedPatientId(null);
          }}
          onUploadDocument={(pid, type) => {
            toast.info(`Upload ${type} for ${patient.fullName}`);
          }}
        />
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            appointments={appointments}
            patients={patients}
            documents={documents}
            onNewAppointment={() => setShowAppointmentForm(true)}
            onViewAppointment={(id) => setActiveTab('calendar')}
            onSeedData={seedSampleData}
          />
        );
      case 'calendar':
        return (
          <CalendarView 
            appointments={appointments}
            patients={patients}
            onSelectEvent={(id) => toast.info(`Viewing appointment ${id}`)}
            onSelectSlot={() => setShowAppointmentForm(true)}
          />
        );
      case 'patients':
        return (
          <PatientList 
            patients={patients}
            appointments={appointments}
            documents={documents}
            onSelectPatient={setSelectedPatientId}
            onAddPatient={handleAddPatient}
          />
        );
      case 'documents':
        return (
          <DocumentHub 
            documents={documents}
            patients={patients}
            onVerify={(id) => updateDoc(doc(db, 'documents', id), { status: 'verified' })}
            onReject={(id) => updateDoc(doc(db, 'documents', id), { status: 'rejected' })}
          />
        );
      case 'notifications':
        return (
          <NotificationsCenter 
            notifications={notifications}
            patients={patients}
            onResend={(id) => toast.success('Notification resent')}
            onNewNotification={() => toast.info('AI drafting new notification...')}
          />
        );
      case 'settings':
        return doctor ? <Settings doctor={doctor} onSave={() => toast.success('Settings saved')} /> : null;
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-bg-main">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setSelectedPatientId(null);
        }} 
        onLogout={handleLogout}
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
      />
      
      <main className="flex-1 p-8 overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedPatientId || activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      {showAppointmentForm && (
        <AppointmentForm 
          patients={patients}
          onClose={() => setShowAppointmentForm(false)}
          onSubmit={handleCreateAppointment}
        />
      )}

      <Toaster position="top-right" richColors />
    </div>
  );
}
