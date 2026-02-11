import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Building2, Users, UserCheck, RefreshCw, TrendingUp, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Tenant {
    id: string;
    name: string;
}

interface User {
    id: string;
    role: string;
}

const SuperAdminHome = () => {
    const [tenants, setTenants] = useState<Tenant[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [tenantsRes, usersRes] = await Promise.all([
                api.get('/tenants'),
                api.get('/users')
            ]);

            setTenants(tenantsRes.data.data || tenantsRes.data);
            const all = usersRes.data.data || usersRes.data;
            const admins = Array.isArray(all.data || all) ? (all.data || all) : all;
            setUsers((admins as User[]).filter((u) => u.role === 'admin'));
        } catch (err) {
            console.error('Error fetching data:', err);
        } finally {
            setLoading(false);
        }
    };

    const avgAdminsPerTenant = tenants.length > 0 ? (users.length / tenants.length).toFixed(1) : '0';

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Dashboard</h1>
                    <p className="text-slate-500 mt-1">Ringkasan sistem antrian dan statistik perusahaan</p>
                </div>
                <Button
                    onClick={fetchData}
                    variant="outline"
                    className="gap-2"
                    disabled={loading}
                >
                    <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                    Refresh
                </Button>
            </div>

            {/* Main Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="border-2 border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                        <div className="flex items-center gap-4">
                            <div className="h-14 w-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-sm">
                                <Building2 className="h-7 w-7 text-white" />
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-medium text-slate-500 mb-1">Total Perusahaan</p>
                                <p className="text-3xl font-bold text-slate-900">{tenants.length}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-2 border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                        <div className="flex items-center gap-4">
                            <div className="h-14 w-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-sm">
                                <UserCheck className="h-7 w-7 text-white" />
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-medium text-slate-500 mb-1">Total Admin</p>
                                <p className="text-3xl font-bold text-slate-900">{users.length}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-2 border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                        <div className="flex items-center gap-4">
                            <div className="h-14 w-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-sm">
                                <Users className="h-7 w-7 text-white" />
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-medium text-slate-500 mb-1">Rata-rata Admin</p>
                                <p className="text-3xl font-bold text-slate-900">{avgAdminsPerTenant}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="border-2 border-slate-200 shadow-sm">
                    <CardContent className="p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <Activity className="h-5 w-5 text-slate-600" />
                            <h3 className="text-lg font-semibold text-slate-900">Aktivitas Sistem</h3>
                        </div>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200">
                                <span className="text-sm text-slate-600">Perusahaan Aktif</span>
                                <span className="text-sm font-bold text-slate-900">{tenants.length}</span>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200">
                                <span className="text-sm text-slate-600">Admin Terdaftar</span>
                                <span className="text-sm font-bold text-slate-900">{users.length}</span>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200">
                                <span className="text-sm text-slate-600">Status Sistem</span>
                                <span className="text-sm font-bold text-green-600 flex items-center gap-1">
                                    <span className="h-2 w-2 bg-green-600 rounded-full"></span>
                                    Online
                                </span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-2 border-slate-200 shadow-sm">
                    <CardContent className="p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <TrendingUp className="h-5 w-5 text-slate-600" />
                            <h3 className="text-lg font-semibold text-slate-900">Informasi</h3>
                        </div>
                        <div className="space-y-3">
                            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                                <div className="flex items-start gap-3">
                                    <Building2 className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                                    <div>
                                        <h4 className="font-semibold text-blue-900 text-sm mb-1">Manajemen Perusahaan</h4>
                                        <p className="text-xs text-blue-700">Kelola data perusahaan yang terdaftar</p>
                                    </div>
                                </div>
                            </div>
                            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                                <div className="flex items-start gap-3">
                                    <UserCheck className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                                    <div>
                                        <h4 className="font-semibold text-green-900 text-sm mb-1">Manajemen Admin</h4>
                                        <p className="text-xs text-green-700">Kelola akun admin untuk perusahaan</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default SuperAdminHome;
