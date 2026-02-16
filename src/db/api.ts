// نظام إدارة الرعاية الصحية - واجهة قاعدة البيانات
import { supabase } from './supabase';
import type {
  Profile,
  Patient,
  Medication,
  DrugInteraction,
  Prescription,
  Appointment,
  Notification,
  PatientMedication,
  DashboardStats,
  DrugConflictCheck
} from '@/types';

// ============= Profiles =============
export async function getAllProfiles(): Promise<Profile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('خطأ في جلب المستخدمين:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function updateProfileRole(userId: string, role: string): Promise<boolean> {
  const { error } = await supabase
    .from('profiles')
    .update({ role })
    .eq('id', userId);

  if (error) {
    console.error('خطأ في تحديث دور المستخدم:', error);
    return false;
  }
  return true;
}

// ============= Patients =============
export async function getAllPatients(): Promise<Patient[]> {
  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('خطأ في جلب المرضى:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function getPatientById(id: string): Promise<Patient | null> {
  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('خطأ في جلب بيانات المريض:', error);
    return null;
  }
  return data;
}

export async function createPatient(patient: Partial<Patient>): Promise<Patient | null> {
  const { data, error } = await supabase
    .from('patients')
    .insert([patient])
    .select()
    .maybeSingle();

  if (error) {
    console.error('خطأ في إضافة المريض:', error);
    return null;
  }
  return data;
}

export async function updatePatient(id: string, updates: Partial<Patient>): Promise<boolean> {
  const { error } = await supabase
    .from('patients')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    console.error('خطأ في تحديث بيانات المريض:', error);
    return false;
  }
  return true;
}

export async function deletePatient(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('patients')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('خطأ في حذف المريض:', error);
    return false;
  }
  return true;
}

// ============= Medications =============
export async function getAllMedications(): Promise<Medication[]> {
  const { data, error } = await supabase
    .from('medications')
    .select('*')
    .order('name');

  if (error) {
    console.error('خطأ في جلب الأدوية:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function createMedication(medication: Partial<Medication>): Promise<Medication | null> {
  const { data, error } = await supabase
    .from('medications')
    .insert([medication])
    .select()
    .maybeSingle();

  if (error) {
    console.error('خطأ في إضافة الدواء:', error);
    return null;
  }
  return data;
}

export async function updateMedication(id: string, updates: Partial<Medication>): Promise<boolean> {
  const { error } = await supabase
    .from('medications')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    console.error('خطأ في تحديث الدواء:', error);
    return false;
  }
  return true;
}

export async function deleteMedication(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('medications')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('خطأ في حذف الدواء:', error);
    return false;
  }
  return true;
}

// ============= Drug Interactions =============
export async function getAllDrugInteractions(): Promise<DrugInteraction[]> {
  const { data, error } = await supabase
    .from('drug_interactions')
    .select('*')
    .order('severity', { ascending: false });

  if (error) {
    console.error('خطأ في جلب التفاعلات الدوائية:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function checkDrugConflicts(ingredients: string[]): Promise<DrugConflictCheck> {
  const { data, error } = await supabase
    .from('drug_interactions')
    .select('*');

  if (error) {
    console.error('خطأ في فحص التفاعلات الدوائية:', error);
    return { has_conflict: false, conflicts: [] };
  }

  const conflicts = (data || []).filter(interaction => {
    return ingredients.includes(interaction.ingredient_a) && 
           ingredients.includes(interaction.ingredient_b);
  });

  return {
    has_conflict: conflicts.length > 0,
    conflicts: conflicts.map(c => ({
      ingredient_a: c.ingredient_a,
      ingredient_b: c.ingredient_b,
      severity: c.severity,
      description: c.description
    }))
  };
}

export async function createDrugInteraction(interaction: Partial<DrugInteraction>): Promise<DrugInteraction | null> {
  const { data, error } = await supabase
    .from('drug_interactions')
    .insert([interaction])
    .select()
    .maybeSingle();

  if (error) {
    console.error('خطأ في إضافة التفاعل الدوائي:', error);
    return null;
  }
  return data;
}

// ============= Patient Medications =============
export async function getPatientMedications(patientId: string): Promise<PatientMedication[]> {
  const { data, error } = await supabase
    .from('patient_medications')
    .select('*')
    .eq('patient_id', patientId)
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('خطأ في جلب أدوية المريض:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function addPatientMedication(medication: Partial<PatientMedication>): Promise<PatientMedication | null> {
  const { data, error } = await supabase
    .from('patient_medications')
    .insert([medication])
    .select()
    .maybeSingle();

  if (error) {
    console.error('خطأ في إضافة دواء للمريض:', error);
    return null;
  }
  return data;
}

export async function updatePatientMedication(id: string, updates: Partial<PatientMedication>): Promise<boolean> {
  const { error } = await supabase
    .from('patient_medications')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    console.error('خطأ في تحديث دواء المريض:', error);
    return false;
  }
  return true;
}

// ============= Prescriptions =============
export async function getAllPrescriptions(): Promise<Prescription[]> {
  const { data, error } = await supabase
    .from('prescriptions')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('خطأ في جلب الروشتات:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function getPatientPrescriptions(patientId: string): Promise<Prescription[]> {
  const { data, error } = await supabase
    .from('prescriptions')
    .select('*')
    .eq('patient_id', patientId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('خطأ في جلب روشتات المريض:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function createPrescription(prescription: Partial<Prescription>): Promise<Prescription | null> {
  const { data, error } = await supabase
    .from('prescriptions')
    .insert([prescription])
    .select()
    .maybeSingle();

  if (error) {
    console.error('خطأ في إضافة الروشتة:', error);
    return null;
  }
  return data;
}

export async function updatePrescription(id: string, updates: Partial<Prescription>): Promise<boolean> {
  const { error } = await supabase
    .from('prescriptions')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    console.error('خطأ في تحديث الروشتة:', error);
    return false;
  }
  return true;
}

// ============= Appointments =============
export async function getAllAppointments(): Promise<Appointment[]> {
  const { data, error } = await supabase
    .from('appointments')
    .select('*')
    .order('appointment_date', { ascending: true });

  if (error) {
    console.error('خطأ في جلب المواعيد:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function getTodayAppointments(): Promise<Appointment[]> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const { data, error } = await supabase
    .from('appointments')
    .select('*')
    .gte('appointment_date', today.toISOString())
    .lt('appointment_date', tomorrow.toISOString())
    .order('appointment_date', { ascending: true });

  if (error) {
    console.error('خطأ في جلب مواعيد اليوم:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function getPatientAppointments(patientId: string): Promise<Appointment[]> {
  const { data, error } = await supabase
    .from('appointments')
    .select('*')
    .eq('patient_id', patientId)
    .order('appointment_date', { ascending: false });

  if (error) {
    console.error('خطأ في جلب مواعيد المريض:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function createAppointment(appointment: Partial<Appointment>): Promise<Appointment | null> {
  const { data, error } = await supabase
    .from('appointments')
    .insert([appointment])
    .select()
    .maybeSingle();

  if (error) {
    console.error('خطأ في إضافة الموعد:', error);
    return null;
  }
  return data;
}

export async function updateAppointment(id: string, updates: Partial<Appointment>): Promise<boolean> {
  const { error } = await supabase
    .from('appointments')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    console.error('خطأ في تحديث الموعد:', error);
    return false;
  }
  return true;
}

export async function deleteAppointment(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('appointments')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('خطأ في حذف الموعد:', error);
    return false;
  }
  return true;
}

// ============= Notifications =============
export async function getAllNotifications(): Promise<Notification[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('خطأ في جلب الإشعارات:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function getPendingNotifications(): Promise<Notification[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('status', 'pending')
    .order('scheduled_for', { ascending: true });

  if (error) {
    console.error('خطأ في جلب الإشعارات المعلقة:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function createNotification(notification: Partial<Notification>): Promise<Notification | null> {
  const { data, error } = await supabase
    .from('notifications')
    .insert([notification])
    .select()
    .maybeSingle();

  if (error) {
    console.error('خطأ في إضافة الإشعار:', error);
    return null;
  }
  return data;
}

export async function updateNotificationStatus(id: string, status: string): Promise<boolean> {
  const updates: Record<string, unknown> = { status };
  if (status === 'sent') {
    updates.sent_at = new Date().toISOString();
  }

  const { error } = await supabase
    .from('notifications')
    .update(updates)
    .eq('id', id);

  if (error) {
    console.error('خطأ في تحديث حالة الإشعار:', error);
    return false;
  }
  return true;
}

// ============= Dashboard Stats =============
export async function getDashboardStats(): Promise<DashboardStats> {
  const [patientsData, appointmentsData, prescriptionsData, notificationsData] = await Promise.all([
    supabase.from('patients').select('*', { count: 'exact', head: true }),
    getTodayAppointments(),
    supabase.from('prescriptions').select('*', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from('notifications').select('*', { count: 'exact', head: true }).eq('status', 'pending')
  ]);

  const recentPatients = await supabase
    .from('patients')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(5);

  const upcomingAppointmentsRaw = await supabase
    .from('appointments')
    .select('*, patient:patients(*)')
    .gte('appointment_date', new Date().toISOString())
    .eq('status', 'scheduled')
    .order('appointment_date', { ascending: true })
    .limit(5);

  return {
    total_patients: patientsData.count || 0,
    today_appointments: appointmentsData.length,
    active_prescriptions: prescriptionsData.count || 0,
    pending_notifications: notificationsData.count || 0,
    recent_patients: Array.isArray(recentPatients.data) ? recentPatients.data : [],
    upcoming_appointments: Array.isArray(upcomingAppointmentsRaw.data) ? upcomingAppointmentsRaw.data : []
  };
}
