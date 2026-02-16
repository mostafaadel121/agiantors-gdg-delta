// صفحة المواعيد
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Calendar as CalendarIcon, Clock } from 'lucide-react';
import { getAllAppointments, getAllPatients, createAppointment, updateAppointment } from '@/db/api';
import { useAuth } from '@/contexts/AuthContext';
import type { Appointment, Patient } from '@/types';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { toast } from 'sonner';

export default function AppointmentsPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    patient_id: '',
    appointment_date: '',
    appointment_time: '',
    duration_minutes: '30',
    notes: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [aptsData, patientsData] = await Promise.all([
      getAllAppointments(),
      getAllPatients()
    ]);
    setAppointments(aptsData);
    setPatients(patientsData);
    setLoading(false);
  };

  const handleSubmit = async () => {
    if (!formData.patient_id || !formData.appointment_date || !formData.appointment_time) {
      toast.error('يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    const appointmentDateTime = `${formData.appointment_date}T${formData.appointment_time}:00`;
    
    const appointment: Partial<Appointment> = {
      patient_id: formData.patient_id,
      doctor_id: user?.id || null,
      appointment_date: appointmentDateTime,
      duration_minutes: parseInt(formData.duration_minutes),
      notes: formData.notes || null,
      status: 'scheduled'
    };

    const result = await createAppointment(appointment);
    if (result) {
      toast.success('تم إضافة الموعد بنجاح');
      setDialogOpen(false);
      setFormData({
        patient_id: '',
        appointment_date: '',
        appointment_time: '',
        duration_minutes: '30',
        notes: ''
      });
      loadData();
    } else {
      toast.error('فشل إضافة الموعد');
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    const success = await updateAppointment(id, { status: status as 'scheduled' | 'completed' | 'cancelled' | 'no_show' });
    if (success) {
      toast.success('تم تحديث حالة الموعد');
      loadData();
    } else {
      toast.error('فشل تحديث حالة الموعد');
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = {
      scheduled: 'default',
      completed: 'secondary',
      cancelled: 'destructive',
      no_show: 'destructive'
    };
    const labels: Record<string, string> = {
      scheduled: 'مجدول',
      completed: 'مكتمل',
      cancelled: 'ملغي',
      no_show: 'لم يحضر'
    };
    return <Badge variant={variants[status] || 'secondary'}>{labels[status] || status}</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">المواعيد</h1>
          <p className="text-muted-foreground">إدارة مواعيد المرضى</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="ml-2 h-4 w-4" />
              موعد جديد
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>إضافة موعد جديد</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>المريض *</Label>
                <Select value={formData.patient_id} onValueChange={(value) => setFormData({ ...formData, patient_id: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر المريض" />
                  </SelectTrigger>
                  <SelectContent>
                    {patients.map(patient => (
                      <SelectItem key={patient.id} value={patient.id}>
                        {patient.full_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>التاريخ *</Label>
                  <Input
                    type="date"
                    value={formData.appointment_date}
                    onChange={(e) => setFormData({ ...formData, appointment_date: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label>الوقت *</Label>
                  <Input
                    type="time"
                    value={formData.appointment_time}
                    onChange={(e) => setFormData({ ...formData, appointment_time: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>المدة (بالدقائق)</Label>
                <Input
                  type="number"
                  value={formData.duration_minutes}
                  onChange={(e) => setFormData({ ...formData, duration_minutes: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label>ملاحظات</Label>
                <Textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="أضف ملاحظات..."
                  rows={3}
                />
              </div>

              <Button onClick={handleSubmit} className="w-full">
                حفظ الموعد
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-4">
        {appointments.map((appointment) => {
          const patient = patients.find(p => p.id === appointment.patient_id);
          return (
            <Card key={appointment.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CalendarIcon className="h-5 w-5 text-primary" />
                    <div>
                      <CardTitle>{patient?.full_name || 'مريض غير معروف'}</CardTitle>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                        <Clock className="h-3 w-3" />
                        <span>
                          {format(new Date(appointment.appointment_date), 'dd MMM yyyy - hh:mm a', { locale: ar })}
                        </span>
                        <span>({appointment.duration_minutes} دقيقة)</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(appointment.status)}
                    {appointment.status === 'scheduled' && (
                      <Select onValueChange={(value) => handleStatusChange(appointment.id, value)}>
                        <SelectTrigger className="w-32">
                          <SelectValue placeholder="تغيير الحالة" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="completed">مكتمل</SelectItem>
                          <SelectItem value="cancelled">ملغي</SelectItem>
                          <SelectItem value="no_show">لم يحضر</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                </div>
              </CardHeader>
              {appointment.notes && (
                <CardContent>
                  <p className="text-sm text-muted-foreground">{appointment.notes}</p>
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
