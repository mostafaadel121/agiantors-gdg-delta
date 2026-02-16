// تخطيط التطبيق الرئيسي مع الشريط الجانبي
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import {
  Home,
  Users,
  FileText,
  Calendar,
  Pill,
  Bell,
  Settings,
  Menu,
  Shield
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

interface AppLayoutProps {
  children: React.ReactNode;
}

const navigation = [
  { name: 'لوحة التحكم', href: '/dashboard', icon: Home, roles: ['admin', 'doctor', 'staff'] },
  { name: 'المرضى', href: '/patients', icon: Users, roles: ['admin', 'doctor', 'staff'] },
  { name: 'الروشتات', href: '/prescriptions', icon: FileText, roles: ['admin', 'doctor', 'staff'] },
  { name: 'المواعيد', href: '/appointments', icon: Calendar, roles: ['admin', 'doctor', 'staff'] },
  { name: 'قاعدة الأدوية', href: '/medications', icon: Pill, roles: ['admin', 'doctor', 'staff'] },
  { name: 'الإشعارات', href: '/notifications', icon: Bell, roles: ['admin', 'doctor', 'staff'] },
  { name: 'الإعدادات', href: '/settings', icon: Settings, roles: ['admin', 'doctor', 'staff', 'patient'] },
  { name: 'إدارة المستخدمين', href: '/admin', icon: Shield, roles: ['admin', 'doctor'] },
];

function SidebarContent() {
  const location = useLocation();
  const { profile } = useAuth();

  const filteredNav = navigation.filter(item => 
    profile?.role && item.roles.includes(profile.role)
  );

  return (
    <div className="flex h-full flex-col gap-2">
      <div className="flex h-14 items-center border-b border-border px-4 lg:h-[60px] lg:px-6">
        <Link to="/dashboard" className="flex items-center gap-2 font-semibold">
          <Pill className="h-6 w-6 text-primary" />
          <span className="text-lg">Againtors</span>
        </Link>
      </div>
      <div className="flex-1 overflow-auto py-2">
        <nav className="grid gap-1 px-2 text-sm font-medium">
          {filteredNav.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:bg-accent',
                  isActive ? 'bg-accent text-accent-foreground' : 'text-muted-foreground'
                )}
              >
                <Icon className="h-4 w-4" />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

export default function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 border-l border-border bg-card">
          <SidebarContent />
        </aside>

        {/* Main Content */}
        <div className="flex flex-1 flex-col">
          {/* Mobile Header */}
          <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b border-border bg-card px-4 lg:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="lg:hidden">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">فتح القائمة</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-64 p-0">
                <SidebarContent />
              </SheetContent>
            </Sheet>
            <div className="flex-1">
              <h1 className="text-lg font-semibold">Againtors</h1>
            </div>
          </header>

          {/* Page Content */}
          <main className="flex-1 p-4 lg:p-6">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
