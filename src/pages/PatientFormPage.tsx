// صفحة إضافة/تعديل مريض
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Plus, X } from 'lucide-react';
import { createPatient, updatePatient, getPatientById } from '@/db/api';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import type { Patient } from '@/types';

export default function PatientFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isEdit = id !== 'new';

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    date_of_birth: '',
    age: '',
    phone: '',
    whatsapp: '',
    medical_history: ''
  });
  const [chronicDiseases, setChronicDiseases] = useState<string[]>([]);
  const [allergies, setAllergies] = useState<string[]>([]);
  const [newDisease, setNewDisease] = useState('');
  const [newAllergy, setNewAllergy] = useState('');

  useEffect(() => {
    if (isEdit && id) {
      loadPatient(id);
    }
  }, [id, isEdit]);

  const loadPatient = async (patientId: string) => {
    const patient = await getPatientById(patientId);
    if (patient) {
      setFormData({
        full_name: patient.full_name,
        date_of_birth: patient.date_of_birth || '',
        age: patient.age?.toString() || '',
        phone: patient.phone || '',
        whatsapp: patient.whatsapp || '',
        medical_history: patient.medical_history || ''
      });
      setChronicDiseases(patient.chronic_diseases || []);
      setAllergies(patient.allergies || []);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const patientData: Partial<Patient> = {
        full_name: formData.full_name,
        date_of_birth: formData.date_of_birth || null,
        age: formData.age ? parseInt(formData.age) : null,
        phone: formData.phone || null,
        whatsapp: formData.whatsapp || null,
        chronic_diseases: chronicDiseases.length > 0 ? chronicDiseases : null,
        allergies: allergies.length > 0 ? allergies : null,
        medical_history: formData.medical_history || null,
        created_by: user?.id
      };

      if (isEdit && id) {
        const success = await updatePatient(id, patientData);
        if (success) {
          toast.success('تم تحديث بيانات المريض بنجاح');
          navigate(`/patients/${id}`);
        } else {
          toast.error('فشل تحديث بيانات المريض');
        }
      } else {
        const newPatient = await createPatient(patientData);
        if (newPatient) {
          toast.success('تم إضافة المريض بنجاح');
          navigate(`/patients/${newPatient.id}`);
        } else {
          toast.error('فشل إضافة المريض');
        }
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء حفظ البيانات');
    } finally {
      setLoading(false);
    }
  };

  const addDisease = () => {
    if (newDisease.trim() && !chronicDiseases.includes(newDisease.trim())) {
      setChronicDiseases([...chronicDiseases, newDisease.trim()]);
      setNewDisease('');
    }
  };

  const removeDisease = (disease: string) => {
    setChronicDiseases(chronicDiseases.filter(d => d !== disease));
  };

  const addAllergy = () => {
    if (newAllergy.trim() && !allergies.includes(newAllergy.trim())) {
      setAllergies([...allergies, newAllergy.trim()]);
      setNewAllergy('');
    }
  };

  const removeAllergy = (allergy: string) => {
    setAllergies(allergies.filter(a => a !== allergy));
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowRight className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">
            {isEdit ? 'تعديل بيانات المريض' : 'إضافة مريض جديد'}
          </h1>
          <p className="text-muted-foreground">
            {isEdit ? 'تحديث معلومات المريض' : 'تسجيل مريض جديد في النظام'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>المعلومات الأساسية</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="full_name">الاسم الكامل *</Label>
                <Input
                  id="full_name"
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  required
                  placeholder="أدخل الاسم الكامل"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="age">العمر</Label>
                <Input
                  id="age"
                  type="number"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  placeholder="أدخل العمر"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="date_of_birth">تاريخ الميلاد</Label>
                <Input
                  id="date_of_birth"
                  type="date"
                  value={formData.date_of_birth}
                  onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">رقم الهاتف</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="05xxxxxxxx"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="whatsapp">رقم الواتساب</Label>
                <Input
                  id="whatsapp"
                  type="tel"
                  value={formData.whatsapp}
                  onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                  placeholder="05xxxxxxxx"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>الأمراض المزمنة</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={newDisease}
                onChange={(e) => setNewDisease(e.target.value)}
                placeholder="أضف مرض مزمن"
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addDisease())}
              />
              <Button type="button" onClick={addDisease}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {chronicDiseases.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {chronicDiseases.map((disease, idx) => (
                  <Badge key={idx} variant="outline" className="gap-1">
                    {disease}
                    <button type="button" onClick={() => removeDisease(disease)}>
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>الحساسية</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={newAllergy}
                onChange={(e) => setNewAllergy(e.target.value)}
                placeholder="أضف حساسية"
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addAllergy())}
              />
              <Button type="button" onClick={addAllergy}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {allergies.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {allergies.map((allergy, idx) => (
                  <Badge key={idx} variant="destructive" className="gap-1">
                    {allergy}
                    <button type="button" onClick={() => removeAllergy(allergy)}>
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>التاريخ المرضي</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              value={formData.medical_history}
              onChange={(e) => setFormData({ ...formData, medical_history: e.target.value })}
              placeholder="أدخل التاريخ المرضي للمريض..."
              rows={6}
            />
          </CardContent>
        </Card>

        <div className="flex gap-4 justify-end">
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>
            إلغاء
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? 'جاري الحفظ...' : isEdit ? 'تحديث البيانات' : 'إضافة المريض'}
          </Button>
        </div>
      </form>
    </div>
  );
}
