import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Phone, 
  BarChart3, 
  List, 
  Wrench, 
  Settings, 
  Users, 
  Monitor, 
  LogOut,
  ChevronRight,
  Home
} from 'lucide-react';

const Index = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  // Menu items based on role
  const getMenuItems = () => {
    const baseMenus = [
      {
        title: 'Loket Panggilan',
        description: 'Panggil antrian ke loket',
        icon: Phone,
        path: '/loket-panggilan',
        color: 'bg-blue-500'
      },
      {
        title: 'Manajemen Loket',
        description: 'Kelola data loket/counter',
        icon: BarChart3,
        path: '/manajemen-loket',
        color: 'bg-green-500'
      },
      {
        title: 'Daftar Antrian',
        description: 'Lihat daftar antrian',
        icon: List,
        path: '/daftar-antrian',
        color: 'bg-purple-500'
      },
      {
        title: 'Manajemen Layanan',
        description: 'Kelola jenis layanan',
        icon: Wrench,
        path: '/manajemen-layanan',
        color: 'bg-orange-500'
      },
      {
        title: 'Pengaturan',
        description: 'Konfigurasi sistem',
        icon: Settings,
        path: '/pengaturan',
        color: 'bg-gray-500'
      },
    ];

    // Add admin-only menus
    if (user?.role === 'admin') {
      baseMenus.push({
        title: 'Manajemen Pengguna',
        description: 'Kelola pengguna/operator',
        icon: Users,
        path: '/manajemen-pengguna',
        color: 'bg-red-500'
      });
    }

    // Add kiosk menus for all roles
    const kioskMenus = [
      {
        title: 'Display Kiosk',
        description: 'Tampilan antrian di kiosk',
        icon: Monitor,
        path: '/kiosk-display',
        color: 'bg-cyan-500'
      },
      {
        title: 'Kiosk Ruang Tunggu',
        description: 'Tampilan tunggu antrian',
        icon: Monitor,
        path: '/kiosk-waiting',
        color: 'bg-indigo-500'
      },
      {
        title: 'Kiosk Cetak Antrian',
        description: 'Cetak tiket antrian',
        icon: Monitor,
        path: '/kiosk-print',
        color: 'bg-teal-500'
      }
    ];

    return [...baseMenus, ...kioskMenus];
  };

  const menuItems = getMenuItems();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-600 p-2">
                <Home className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Menu Utama</h1>
                <p className="text-sm text-gray-500">Sistem Manajemen Antrian</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                <p className="text-xs text-gray-500 capitalize">{user?.role === 'super_admin' ? 'Super Admin' : user?.role}</p>
              </div>
              <Button
                onClick={handleLogout}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Greeting Card */}
        <Card className="mb-8 bg-gradient-to-r from-blue-600 to-blue-700 border-0 text-white shadow-lg">
          <CardHeader>
            <CardTitle>Selamat datang, {user?.name}!</CardTitle>
            <CardDescription className="text-blue-100">
              Pilih menu di bawah untuk mengelola sistem antrian
            </CardDescription>
          </CardHeader>
        </Card>

        {/* Menu Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {menuItems.map((menu) => {
            const Icon = menu.icon;
            return (
              <Card
                key={menu.path}
                className="group cursor-pointer overflow-hidden transition-all duration-300 hover:shadow-lg hover:border-blue-400"
                onClick={() => navigate(menu.path)}
              >
                <CardHeader className="pb-4">
                  <div className="mb-4 flex items-center justify-between">
                    <div className={`rounded-lg p-3 ${menu.color}`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <ChevronRight className="h-5 w-5 text-gray-400 transition-all group-hover:translate-x-1 group-hover:text-blue-600" />
                  </div>
                  <CardTitle className="text-lg">{menu.title}</CardTitle>
                  <CardDescription>{menu.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    className="w-full"
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(menu.path);
                    }}
                  >
                    Buka
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Quick Info */}
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-sm font-medium text-gray-600">Sistem Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-green-500"></div>
                <span className="text-sm font-medium text-gray-900">Online</span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-sm font-medium text-gray-600">Role Anda</CardTitle>
            </CardHeader>
            <CardContent>
              <span className="inline-block rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-900 capitalize">
                {user?.role === 'super_admin' ? 'Super Admin' : user?.role}
              </span>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-sm font-medium text-gray-600">Perusahaan</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm font-medium text-gray-900">
                {user?.tenant?.name || 'Umum'}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Index;
