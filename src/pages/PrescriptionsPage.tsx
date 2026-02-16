// صفحة الروشتات
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, FileText, AlertTriangle } from 'lucide-react';
import { getAllPrescriptions, getAllPatients, getAllMedications, createPrescription } from '@/db/api';
import { supabase } from '@/db/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { Prescription, Patient, Medication, PrescriptionMedication } from '@/types';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { toast } from 'sonner';

export default function PrescriptionsPage() {
  const { user } = useAuth();
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState('');
  const [selectedMeds, setSelectedMeds] = useState<PrescriptionMedication[]>([]);
  const [notes, setNotes] = useState('');
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [presData, patientsData, medsData] = await Promise.all([
      getAllPrescriptions(),
      getAllPatients(),
      getAllMedications()
    ]);
    setPrescriptions(presData);
    setPatients(patientsData);
    setMedications(medsData);
    setLoading(false);
  };

  const handleAddMedication = (medId: string) => {
    const med = medications.find(m => m.id === medId);
    if (med && !selectedMeds.find(m => m.medication_id === medId)) {
      setSelectedMeds([...selectedMeds, {
        medication_id: med.id,
        medication_name: med.name,
        active_ingredients: med.active_ingredients,
        dosage: '',
        frequency: '',
        duration: ''
      }]);
    }
  };

  const updateMedication = (index: number, field: keyof PrescriptionMedication, value: string) => {
    const updated = [...selectedMeds];
    updated[index] = { ...updated[index], [field]: value };
    setSelectedMeds(updated);
  };

  const removeMedication = (index: number) => {
    setSelectedMeds(selectedMeds.filter((_, i) => i !== index));
  };

  const checkDrugInteractions = async () => {
    if (!selectedPatient || selectedMeds.length === 0) return;

    setChecking(true);
    try {
      const { data, error } = await supabase.functions.invoke('check-drug-interactions', {
        body: {
          patient_id: selectedPatient,
          new_medications: selectedMeds.map(m => ({
            medication_name: m.medication_name,
            active_ingredients: m.active_ingredients
          })),
          doctor_id: user?.id
        }
      });

      if (error) {
        const errorMsg = await error?.context?.text();
        console.error('خطأ في فحص التفاعلات:', errorMsg || error?.message);
        toast.error('فشل فحص التفاعلات الدوائية');
        return;
      }

      if (data?.has_conflict) {
        const criticalConflicts = data.conflicts.filter((c: { severity: string }) => 
          c.severity === 'critical' || c.severity === 'severe'
        );
        
        if (criticalConflicts.length > 0) {
          toast.error('تحذير: تم اكتشاف تفاعلات دوائية خطيرة!');
          return false;
        } else {
          toast.warning('تنبيه: توجد تفاعلات دوائية بسيطة');
        }
      } else {
        toast.success('لا توجد تفاعلات دوائية');
      }
      return true;
    } catch (err) {
      console.error('خطأ في فحص التفاعلات:', err);
      toast.error('حدث خطأ أثناء فحص التفاعلات');
      return false;
    } finally {
      setChecking(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedPatient || selectedMeds.length === 0) {
      toast.error('يرجى اختيار مريض وإضافة أدوية');
      return;
    }

    // فحص التفاعلات أولاً
    const canProceed = await checkDrugInteractions();
    if (canProceed === false) {
      return;
    }

    const prescription: Partial<Prescription> = {
      patient_id: selectedPatient,
      doctor_id: user?.id || '',
      medications: selectedMeds as unknown as PrescriptionMedication[],
      notes: notes || null,
      status: 'active'
    };

    const result = await createPrescription(prescription);
    if (result) {
      toast.success('تم إضافة الروشتة بنجاح');
      setDialogOpen(false);
      setSelectedPatient('');
      setSelectedMeds([]);
      setNotes('');
      loadData();
    } else {
      toast.error('فشل إضافة الروشتة');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-full bg-muted" />
        <div className="grid gap-4">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-32 bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">الروشتات</h1>
          <p className="text-muted-foreground">إدارة الروشتات الطبية</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="ml-2 h-4 w-4" />
              روشتة جديدة
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>إضافة روشتة جديدة</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>المريض</Label>
                <Select value={selectedPatient} onValueChange={setSelectedPatient}>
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

              <div className="space-y-2">
                <Label>إضافة دواء</Label>
                <Select onValueChange={handleAddMedication}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر دواء" />
                  </SelectTrigger>
                  <SelectContent>
                    {medications.map(med => (
                      <SelectItem key={med.id} value={med.id}>
                        {med.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedMeds.length > 0 && (
                <div className="space-y-3 border border-border rounded-lg p-4">
                  <h3 className="font-medium">الأدوية المضافة</h3>
                  {selectedMeds.map((med, idx) => (
                    <Card key={idx}>
                      <CardContent className="pt-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <p className="font-medium">{med.medication_name}</p>
                          <Button variant="ghost" size="sm" onClick={() => removeMedication(idx)}>
                            حذف
                          </Button>
                        </div>
                        <div className="grid gap-3 md:grid-cols-3">
                          <div>
                            <Label className="text-xs">الجرعة</Label>
                            <input
                              type="text"
                              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                              placeholder="مثال: 500mg"
                              value={med.dosage}
                              onChange={(e) => updateMedication(idx, 'dosage', e.target.value)}
                            />
                          </div>
                          <div>
                            <Label className="text-xs">التكرار</Label>
                            <input
                              type="text"
                              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                              placeholder="مثال: 3 مرات يومياً"
                              value={med.frequency}
                              onChange={(e) => updateMedication(idx, 'frequency', e.target.value)}
                            />
                          </div>
                          <div>
                            <Label className="text-xs">المدة</Label>
                            <input
                              type="text"
                              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                              placeholder="مثال: 7 أيام"
                              value={med.duration}
                              onChange={(e) => updateMedication(idx, 'duration', e.target.value)}
                            />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <Label>ملاحظات</Label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="أضف ملاحظات إضافية..."
                  rows={3}
                />
              </div>

              <div className="flex gap-2">
                <Button onClick={checkDrugInteractions} variant="outline" disabled={checking || !selectedPatient || selectedMeds.length === 0}>
                  <AlertTriangle className="ml-2 h-4 w-4" />
                  {checking ? 'جاري الفحص...' : 'فحص التفاعلات'}
                </Button>
                <Button onClick={handleSubmit} className="flex-1">
                  حفظ الروشتة
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {prescriptions.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">لا توجد روشتات</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {prescriptions.map((prescription) => {
            const patient = patients.find(p => p.id === prescription.patient_id);
            return (
              <Card key={prescription.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>{patient?.full_name || 'مريض غير معروف'}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(prescription.created_at), 'dd MMM yyyy', { locale: ar })}
                      </p>
                    </div>
                    <Badge variant={prescription.status === 'active' ? 'default' : 'secondary'}>
                      {prescription.status === 'active' ? 'نشط' : prescription.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <p className="font-medium text-sm">الأدوية:</p>
                    {Array.isArray(prescription.medications) && prescription.medications.map((med, idx) => (
                      <div key={idx} className="text-sm border-r-2 border-primary pr-3">
                        <p className="font-medium">{med.medication_name}</p>
                        <p className="text-muted-foreground">
                          {med.dosage} - {med.frequency} - {med.duration}
                        </p>
                      </div>
                    ))}
                    {prescription.notes && (
                      <div className="mt-3 pt-3 border-t border-border">
                        <p className="text-sm text-muted-foreground">{prescription.notes}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
