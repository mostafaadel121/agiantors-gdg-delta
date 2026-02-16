// صفحة تفاصيل المريض
import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ArrowRight, 
  Edit, 
  Phone, 
  Calendar, 
  AlertCircle,
  Pill,
  FileText,
  Clock
} from 'lucide-react';
import { 
  getPatientById, 
  getPatientMedications, 
  getPatientPrescriptions,
  getPatientAppointments 
} from '@/db/api';
import type { Patient, PatientMedication, Prescription, Appointment } from '@/types';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

export default function PatientDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [medications, setMedications] = useState<PatientMedication[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadPatientData(id);
    }
  }, [id]);

  const loadPatientData = async (patientId: string) => {
    setLoading(true);
    const [patientData, medsData, presData, appData] = await Promise.all([
      getPatientById(patientId),
      getPatientMedications(patientId),
      getPatientPrescriptions(patientId),
      getPatientAppointments(patientId)
    ]);
    
    setPatient(patientData);
    setMedications(medsData);
    setPrescriptions(presData);
    setAppointments(appData);
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-full bg-muted" />
        <Skeleton className="h-64 w-full bg-muted" />
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <p className="text-muted-foreground">المريض غير موجود</p>
        <Link to="/patients">
          <Button className="mt-4">العودة للمرضى</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/patients')}>
            <ArrowRight className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{patient.full_name}</h1>
            <p className="text-muted-foreground">معلومات المريض</p>
          </div>
        </div>
        <Link to={`/patients/${patient.id}/edit`}>
          <Button>
            <Edit className="ml-2 h-4 w-4" />
            تعديل البيانات
          </Button>
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">معلومات أساسية</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {patient.age && (
              <div>
                <p className="text-sm text-muted-foreground">العمر</p>
                <p className="font-medium">{patient.age} سنة</p>
              </div>
            )}
            {patient.phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{patient.phone}</span>
              </div>
            )}
            {patient.date_of_birth && (
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>{format(new Date(patient.date_of_birth), 'dd MMM yyyy', { locale: ar })}</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">الأمراض المزمنة</CardTitle>
          </CardHeader>
          <CardContent>
            {patient.chronic_diseases && patient.chronic_diseases.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {patient.chronic_diseases.map((disease, idx) => (
                  <Badge key={idx} variant="outline">{disease}</Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">لا توجد أمراض مزمنة مسجلة</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">الحساسية</CardTitle>
          </CardHeader>
          <CardContent>
            {patient.allergies && patient.allergies.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {patient.allergies.map((allergy, idx) => (
                  <Badge key={idx} variant="destructive" className="gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {allergy}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">لا توجد حساسية مسجلة</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="medications" className="w-full">
        <TabsList>
          <TabsTrigger value="medications">الأدوية الحالية</TabsTrigger>
          <TabsTrigger value="prescriptions">الروشتات</TabsTrigger>
          <TabsTrigger value="appointments">المواعيد</TabsTrigger>
          <TabsTrigger value="history">التاريخ المرضي</TabsTrigger>
        </TabsList>

        <TabsContent value="medications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>الأدوية الحالية</CardTitle>
            </CardHeader>
            <CardContent>
              {medications.length > 0 ? (
                <div className="space-y-3">
                  {medications.map((med) => (
                    <div key={med.id} className="flex items-start justify-between border-b border-border pb-3 last:border-0">
                      <div className="flex items-start gap-3">
                        <Pill className="h-5 w-5 text-primary mt-0.5" />
                        <div>
                          <p className="font-medium">{med.medication_name}</p>
                          <p className="text-sm text-muted-foreground">
                            {med.dosage} - {med.frequency}
                          </p>
                          {med.active_ingredients && (
                            <p className="text-xs text-muted-foreground mt-1">
                              المواد الفعالة: {med.active_ingredients.join(', ')}
                            </p>
                          )}
                        </div>
                      </div>
                      {med.is_active && (
                        <Badge variant="default">نشط</Badge>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">لا توجد أدوية حالية</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="prescriptions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>الروشتات</CardTitle>
            </CardHeader>
            <CardContent>
              {prescriptions.length > 0 ? (
                <div className="space-y-3">
                  {prescriptions.map((pres) => (
                    <div key={pres.id} className="flex items-start justify-between border-b border-border pb-3 last:border-0">
                      <div className="flex items-start gap-3">
                        <FileText className="h-5 w-5 text-primary mt-0.5" />
                        <div>
                          <p className="font-medium">
                            {format(new Date(pres.created_at), 'dd MMM yyyy', { locale: ar })}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {Array.isArray(pres.medications) ? pres.medications.length : 0} دواء
                          </p>
                        </div>
                      </div>
                      <Badge variant={pres.status === 'active' ? 'default' : 'secondary'}>
                        {pres.status === 'active' ? 'نشط' : pres.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">لا توجد روشتات</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appointments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>المواعيد</CardTitle>
            </CardHeader>
            <CardContent>
              {appointments.length > 0 ? (
                <div className="space-y-3">
                  {appointments.map((apt) => (
                    <div key={apt.id} className="flex items-start justify-between border-b border-border pb-3 last:border-0">
                      <div className="flex items-start gap-3">
                        <Clock className="h-5 w-5 text-primary mt-0.5" />
                        <div>
                          <p className="font-medium">
                            {format(new Date(apt.appointment_date), 'dd MMM yyyy - hh:mm a', { locale: ar })}
                          </p>
                          {apt.notes && (
                            <p className="text-sm text-muted-foreground">{apt.notes}</p>
                          )}
                        </div>
                      </div>
                      <Badge variant={apt.status === 'scheduled' ? 'default' : 'secondary'}>
                        {apt.status === 'scheduled' ? 'مجدول' : apt.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">لا توجد مواعيد</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>التاريخ المرضي</CardTitle>
            </CardHeader>
            <CardContent>
              {patient.medical_history ? (
                <p className="text-sm whitespace-pre-wrap">{patient.medical_history}</p>
              ) : (
                <p className="text-center text-muted-foreground py-8">لا يوجد تاريخ مرضي مسجل</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
