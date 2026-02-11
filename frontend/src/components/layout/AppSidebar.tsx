import {
  LayoutDashboard, Monitor, Printer, Settings, Users, ListOrdered, Building2, Home, LogOut
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useAuth } from "@/contexts/AuthContext";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarSeparator, SidebarFooter
} from "@/components/ui/sidebar";
import { Button } from "../ui/button";

const operatorMenu = [
  { title: "Loket Panggilan", url: ".", icon: Home },
];

const adminMenu = [
  { title: "Dashboard", url: ".", icon: LayoutDashboard },
  { title: "Manajemen Loket", url: "manajemen-loket", icon: Monitor },
  { title: "Daftar Antrian", url: "daftar-antrian", icon: ListOrdered },
  { title: "Manajemen Layanan", url: "manajemen-layanan", icon: Building2 },
  { title: "Manajemen Pengguna", url: "manajemen-pengguna", icon: Users },
  { title: "Pengaturan", url: "pengaturan", icon: Settings },
];

const superAdminMenu = [
  { title: "Dashboard", url: ".", icon: LayoutDashboard },
  { title: "Manajemen Perusahaan", url: "tenants", icon: Building2 },
  { title: "Manajemen Admin", url: "admins", icon: Users },
  { title: "Pengaturan", url: "settings", icon: Settings },
];

const kioskMenu = [
  { title: "Display Kiosk", url: "/kiosk-display", icon: Monitor },
  { title: "Kiosk Ruang Tunggu", url: "/kiosk-waiting", icon: Users },
  { title: "Kiosk Cetak Antrian", url: "/kiosk-print", icon: Printer },
];

export function AppSidebar() {
  const { user, logout } = useAuth();

  const getMenu = () => {
    if (user?.role === 'super_admin') return superAdminMenu;
    if (user?.role === 'operator') return operatorMenu;
    return adminMenu;
  };

  const menuItems = getMenu();
  const basePath = user?.role === 'super_admin'
    ? '/super-admin/dashboard'
    : user?.role === 'operator'
      ? '/operator/dashboard'
      : '/admin/dashboard';

  return (
    <Sidebar className="border-r border-slate-200 bg-white">
      <SidebarHeader className="h-16 flex items-center justify-center border-b border-slate-100 px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-blue-200 shadow-md">
            <Building2 className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-slate-800 text-base leading-tight">AntrianRS</span>
            <span className="text-[10px] font-medium text-slate-400 uppercase tracking-widest">Sistem Pintar</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="p-3">
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 px-2">
            Menu Utama
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild tooltip={item.title} className="h-10 transition-all hover:bg-slate-50 hover:text-blue-600 group">
                    <NavLink
                      to={item.url === "." ? basePath : `${basePath}/${item.url}`}
                      end={item.url === "."}
                      activeClassName="bg-blue-50 text-blue-600 font-semibold shadow-none border-r-2 border-blue-600 rounded-none rounded-l-md"
                      className="flex items-center w-full px-3 py-2 gap-3"
                    >
                      <item.icon className="h-4 w-4 text-slate-500 group-hover:text-blue-600 transition-colors" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator className="my-4 bg-slate-100" />

        {user?.role !== 'super_admin' && (
          <SidebarGroup>
            <SidebarGroupLabel className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 px-2">
              Akses Kiosk
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {kioskMenu.map((item) => (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton asChild tooltip={item.title} className="h-10 transition-all hover:bg-slate-50 hover:text-blue-600 group">
                      <NavLink to={item.url} activeClassName="bg-blue-50 text-blue-600 font-semibold">
                        <item.icon className="h-4 w-4 text-slate-500 group-hover:text-blue-600 transition-colors" />
                        <span>{item.title}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-slate-100">
        <Button variant="outline" className="w-full text-slate-500 hover:text-red-600 hover:bg-red-50 border-slate-200" onClick={logout}>
          <LogOut className="mr-2 h-4 w-4" /> Keluar
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
