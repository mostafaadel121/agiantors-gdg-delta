// صفحة إدارة المستخدمين (Admin)
import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Shield, Users } from 'lucide-react';
import { getAllProfiles, updateProfileRole } from '@/db/api';
import type { Profile } from '@/types';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

export default function AdminPage() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfiles();
  }, []);

  const loadProfiles = async () => {
    setLoading(true);
    const data = await getAllProfiles();
    setProfiles(data);
    setLoading(false);
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    const success = await updateProfileRole(userId, newRole);
    if (success) {
      toast.success('تم تحديث دور المستخدم بنجاح');
      loadProfiles();
    } else {
      toast.error('فشل تحديث دور المستخدم');
    }
  };

  const getRoleBadge = (role: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'outline'> = {
      admin: 'default',
      doctor: 'default',
      staff: 'secondary',
      patient: 'outline'
    };
    const labels: Record<string, string> = {
      admin: 'مدير',
      doctor: 'طبيب',
      staff: 'موظف',
      patient: 'مريض'
    };
    return <Badge variant={variants[role] || 'outline'}>{labels[role] || role}</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Shield className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">إدارة المستخدمين</h1>
          <p className="text-muted-foreground">إدارة أدوار وصلاحيات المستخدمين</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>المستخدمون</CardTitle>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="h-4 w-4" />
              <span>{profiles.length} مستخدم</span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {profiles.map((profile) => (
              <div
                key={profile.id}
                className="flex items-center justify-between border-b border-border pb-4 last:border-0"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <p className="font-medium">{profile.full_name || 'مستخدم'}</p>
                    {getRoleBadge(profile.role)}
                  </div>
                  <div className="flex flex-col gap-1 text-sm text-muted-foreground">
                    {profile.email && <span>{profile.email}</span>}
                    {profile.phone && <span>{profile.phone}</span>}
                    <span className="text-xs">
                      انضم في {format(new Date(profile.created_at), 'dd MMM yyyy', { locale: ar })}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Select
                    value={profile.role}
                    onValueChange={(value) => handleRoleChange(profile.id, value)}
                  >
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">مدير</SelectItem>
                      <SelectItem value="doctor">طبيب</SelectItem>
                      <SelectItem value="staff">موظف</SelectItem>
                      <SelectItem value="patient">مريض</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>معلومات الأدوار</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-start gap-3">
            <Badge variant="default">مدير / طبيب</Badge>
            <p className="text-sm text-muted-foreground">
              صلاحيات كاملة: إدارة المرضى، الروشتات، المواعيد، قاعدة الأدوية، والمستخدمين
            </p>
          </div>
          <div className="flex items-start gap-3">
            <Badge variant="secondary">موظف</Badge>
            <p className="text-sm text-muted-foreground">
              إدارة المرضى والمواعيد وعرض الروشتات
            </p>
          </div>
          <div className="flex items-start gap-3">
            <Badge variant="outline">مريض</Badge>
            <p className="text-sm text-muted-foreground">
              عرض البيانات الشخصية والمواعيد والروشتات الخاصة فقط
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
