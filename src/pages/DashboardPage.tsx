// لوحة التحكم الرئيسية
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Users, Calendar, FileText, Bell, Plus, ArrowRight } from 'lucide-react';
import { getDashboardStats } from '@/db/api';
import type { DashboardStats } from '@/types';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    const data = await getDashboardStats();
    setStats(data);
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48 bg-muted" />
          <Skeleton className="h-10 w-32 bg-muted" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map(i => (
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
          <h1 className="text-3xl font-bold">لوحة التحكم</h1>
          <p className="text-muted-foreground">نظرة عامة على النظام</p>
        </div>
        <Link to="/patients/new">
          <Button>
            <Plus className="ml-2 h-4 w-4" />
            إضافة مريض جديد
          </Button>
        </Link>
      </div>

      {/* إحصائيات سريعة */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي المرضى</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.total_patients || 0}</div>
            <p className="text-xs text-muted-foreground">مريض مسجل في النظام</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">مواعيد اليوم</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.today_appointments || 0}</div>
            <p className="text-xs text-muted-foreground">موعد مجدول اليوم</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الروشتات النشطة</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.active_prescriptions || 0}</div>
            <p className="text-xs text-muted-foreground">روشتة نشطة</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إشعارات معلقة</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.pending_notifications || 0}</div>
            <p className="text-xs text-muted-foreground">إشعار في الانتظار</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* المرضى الجدد */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>المرضى الجدد</CardTitle>
              <Link to="/patients">
                <Button variant="ghost" size="sm">
                  عرض الكل
                  <ArrowRight className="mr-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {stats?.recent_patients && stats.recent_patients.length > 0 ? (
              <div className="space-y-4">
                {stats.recent_patients.map((patient) => (
                  <Link
                    key={patient.id}
                    to={`/patients/${patient.id}`}
                    className="flex items-center justify-between rounded-lg border border-border p-3 hover:bg-accent transition-colors"
                  >
                    <div>
                      <p className="font-medium">{patient.full_name}</p>
                      <p className="text-sm text-muted-foreground">
                        {patient.age ? `${patient.age} سنة` : 'العمر غير محدد'}
                      </p>
                    </div>
                    <div className="text-left">
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(patient.created_at), 'dd MMM yyyy', { locale: ar })}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">لا يوجد مرضى جدد</p>
            )}
          </CardContent>
        </Card>

        {/* المواعيد القادمة */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>المواعيد القادمة</CardTitle>
              <Link to="/appointments">
                <Button variant="ghost" size="sm">
                  عرض الكل
                  <ArrowRight className="mr-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {stats?.upcoming_appointments && stats.upcoming_appointments.length > 0 ? (
              <div className="space-y-4">
                {stats.upcoming_appointments.map((appointment) => (
                  <div
                    key={appointment.id}
                    className="flex items-center justify-between rounded-lg border border-border p-3"
                  >
                    <div>
                      <p className="font-medium">{appointment.patient?.full_name || 'مريض غير معروف'}</p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(appointment.appointment_date), 'dd MMM yyyy - hh:mm a', { locale: ar })}
                      </p>
                    </div>
                    <Badge variant={appointment.status === 'scheduled' ? 'default' : 'secondary'}>
                      {appointment.status === 'scheduled' ? 'مجدول' : appointment.status}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">لا توجد مواعيد قادمة</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
