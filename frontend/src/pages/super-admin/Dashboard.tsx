import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Trash2, Plus, AlertCircle, Loader, Edit2, Building2, Users, UserCheck, RefreshCw, LogOut } from 'lucide-react';

interface Tenant {
    id: string;
    name: string;
    address?: string;
    phone?: string;
}

interface User {
    id: string;
    name: string;
    email: string;
    role: string;
    tenant_id?: string;
    tenant?: Tenant;
}

const SuperAdminDashboard = () => {
    const { logout } = useAuth();

    // Tenant state
    const [tenants, setTenants] = useState<Tenant[]>([]);
    const [tenantsLoading, setTenantsLoading] = useState(true);
    const [tenantsError, setTenantsError] = useState<string | null>(null);

    // Form state - Tenant
    const [newTenantName, setNewTenantName] = useState('');
    const [newTenantAddress, setNewTenantAddress] = useState('');
    const [newTenantPhone, setNewTenantPhone] = useState('');
    const [tenantSubmitting, setTenantSubmitting] = useState(false);

    // Form state - Admin User
    const [selectedTenantId, setSelectedTenantId] = useState('');
    const [adminName, setAdminName] = useState('');
    const [adminEmail, setAdminEmail] = useState('');
    const [adminPassword, setAdminPassword] = useState('');
    const [adminSubmitting, setAdminSubmitting] = useState(false);
    const [adminError, setAdminError] = useState<string | null>(null);

    // Users (admin) state
    const [users, setUsers] = useState<User[]>([]);
    const [usersLoading, setUsersLoading] = useState(true);
    const [usersError, setUsersError] = useState<string | null>(null);

    // Edit user state
    const [editingUserId, setEditingUserId] = useState<string | null>(null);
    const [editingName, setEditingName] = useState('');
    const [editingEmail, setEditingEmail] = useState('');
    const [editingPassword, setEditingPassword] = useState('');
    const [editingSubmitting, setEditingSubmitting] = useState(false);

    // Fetch tenants on mount
    useEffect(() => {
        fetchTenants();
        fetchUsers();
    }, []);

    const fetchTenants = async () => {
        try {
            setTenantsLoading(true);
            setTenantsError(null);
            const response = await api.get('/tenants');
            setTenants(response.data.data || response.data);
        } catch (err: unknown) {
            const errorMessage = err instanceof Error && 'response' in err
                ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
                : undefined;
            setTenantsError(errorMessage || 'Failed to fetch tenants');
            console.error('Error fetching tenants:', err);
        } finally {
            setTenantsLoading(false);
        }
    };

    const fetchUsers = async () => {
        try {
            setUsersLoading(true);
            setUsersError(null);
            const res = await api.get('/users');
            const all = res.data.data || res.data;
            const admins = Array.isArray(all.data || all) ? (all.data || all) : all;
            setUsers((admins as User[]).filter((u) => u.role === 'admin'));
        } catch (err: unknown) {
            const errorMessage = err instanceof Error && 'response' in err
                ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
                : undefined;
            setUsersError(errorMessage || 'Gagal mengambil users');
            console.error('Error fetching users:', err);
        } finally {
            setUsersLoading(false);
        }
    };

    const handleAddTenant = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTenantName.trim()) return;

        setTenantSubmitting(true);
        setTenantsError(null);
        try {
            const response = await api.post('/tenants', {
                name: newTenantName,
                address: newTenantAddress,
                phone: newTenantPhone,
            });
            setTenants((prev) => [...prev, response.data]);
            setNewTenantName('');
            setNewTenantAddress('');
            setNewTenantPhone('');
        } catch (err: unknown) {
            const errorMessage = err instanceof Error && 'response' in err
                ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
                : undefined;
            setTenantsError(errorMessage || 'Failed to add tenant');
            console.error('Failed to add tenant:', err);
        } finally {
            setTenantSubmitting(false);
        }
    };

    const handleDeleteTenant = async (id: string, name: string) => {
        if (!confirm(`Apakah anda yakin ingin menghapus perusahaan "${name}"?`)) return;

        try {
            await api.delete(`/tenants/${id}`);
            setTenants((prev) => prev.filter((t) => t.id !== id));
        } catch (err: unknown) {
            const errorMessage = err instanceof Error && 'response' in err
                ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
                : undefined;
            setTenantsError(errorMessage || 'Failed to delete tenant');
            console.error('Failed to delete tenant:', err);
        }
    };

    const handleAddAdminUser = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedTenantId || !adminName.trim() || !adminEmail.trim() || !adminPassword.trim()) {
            setAdminError('Semua field harus diisi');
            return;
        }

        setAdminSubmitting(true);
        setAdminError(null);
        try {
            await api.post('/users', {
                name: adminName,
                email: adminEmail,
                password: adminPassword,
                role: 'admin',
                tenant_id: selectedTenantId,
            });
            setAdminName('');
            setAdminEmail('');
            setAdminPassword('');
            setSelectedTenantId('');
            await fetchUsers();
        } catch (err: unknown) {
            const errorMessage = err instanceof Error && 'response' in err
                ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
                : undefined;
            setAdminError(errorMessage || 'Failed to add admin user');
            console.error('Failed to add admin user:', err);
        } finally {
            setAdminSubmitting(false);
        }
    };

    const handleDeleteUser = async (id: string, name: string) => {
        if (!confirm(`Apakah anda yakin ingin menghapus admin "${name}"?`)) return;
        try {
            await api.delete(`/users/${id}`);
            setUsers((prev) => prev.filter((u) => u.id !== id));
        } catch (err: unknown) {
            const errorMessage = err instanceof Error && 'response' in err
                ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
                : undefined;
            setUsersError(errorMessage || 'Failed to delete user');
            console.error('Failed to delete user:', err);
        }
    };

    const handleStartEdit = (user: User) => {
        setEditingUserId(user.id);
        setEditingName(user.name || '');
        setEditingEmail(user.email || '');
        setEditingPassword('');
    };

    const handleCancelEdit = () => {
        setEditingUserId(null);
        setEditingName('');
        setEditingEmail('');
        setEditingPassword('');
    };

    const handleUpdateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingUserId) return;
        setEditingSubmitting(true);
        try {
            const payload: Record<string, string> = { name: editingName, email: editingEmail };
            if (editingPassword.trim()) payload.password = editingPassword;
            const res = await api.put(`/users/${editingUserId}`, payload);
            setUsers((prev) => prev.map((u) => (u.id === editingUserId ? res.data : u)));
            handleCancelEdit();
        } catch (err: unknown) {
            const errorMessage = err instanceof Error && 'response' in err
                ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
                : undefined;
            setUsersError(errorMessage || 'Failed to update user');
            console.error('Failed to update user:', err);
        } finally {
            setEditingSubmitting(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-slate-50/50 p-6 gap-6">

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Super Admin Dashboard</h1>
                    <p className="text-slate-500 mt-1">Kelola master data perusahaan/instansi dan akun admin</p>
                </div>
                <div className="flex gap-3">
                    <Button
                        onClick={() => { fetchTenants(); fetchUsers(); }}
                        variant="outline"
                        className="gap-2"
                    >
                        <RefreshCw className="h-4 w-4" />
                        Refresh
                    </Button>
                    <Button onClick={logout} variant="destructive" className="gap-2">
                        <LogOut className="h-4 w-4" />
                        Logout
                    </Button>
                </div>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="border-2 border-slate-200">
                    <CardContent className="p-6">
                        <div className="flex items-center gap-4">
                            <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                                <Building2 className="h-6 w-6 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-slate-500">Total Perusahaan</p>
                                <p className="text-2xl font-bold text-slate-900">{tenants.length}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-2 border-slate-200">
                    <CardContent className="p-6">
                        <div className="flex items-center gap-4">
                            <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
                                <UserCheck className="h-6 w-6 text-green-600" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-slate-500">Total Admin</p>
                                <p className="text-2xl font-bold text-slate-900">{users.length}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-2 border-slate-200">
                    <CardContent className="p-6">
                        <div className="flex items-center gap-4">
                            <div className="h-12 w-12 bg-purple-100 rounded-full flex items-center justify-center">
                                <Users className="h-6 w-6 text-purple-600" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-slate-500">Rata-rata Admin/Perusahaan</p>
                                <p className="text-2xl font-bold text-slate-900">
                                    {tenants.length > 0 ? (users.length / tenants.length).toFixed(1) : '0'}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Error Messages */}
            {(tenantsError || adminError || usersError) && (
                <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 animate-in fade-in slide-in-from-top-1">
                    <AlertCircle className="h-5 w-5 flex-shrink-0" />
                    <span className="flex-1">{tenantsError || adminError || usersError}</span>
                    <button
                        onClick={() => { setTenantsError(null); setAdminError(null); setUsersError(null); }}
                        className="underline font-semibold hover:text-red-800"
                    >
                        Tutup
                    </button>
                </div>
            )}

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Left Column: Tenant List */}
                <div className="lg:col-span-2 space-y-6">
                    <Card className="border-2 border-slate-200 shadow-md">
                        <CardHeader className="bg-slate-50 border-b border-slate-200">
                            <CardTitle className="text-slate-900">Daftar Perusahaan</CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            {tenantsLoading ? (
                                <div className="flex items-center justify-center py-12">
                                    <Loader className="h-8 w-8 animate-spin text-blue-600" />
                                    <span className="ml-3 text-slate-600 font-medium">Memuat perusahaan...</span>
                                </div>
                            ) : tenants.length === 0 ? (
                                <div className="text-center py-12 text-slate-400">
                                    <Building2 className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                    <p className="text-sm">Belum ada perusahaan yang terdaftar.</p>
                                </div>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow className="bg-slate-100 hover:bg-slate-100 border-b-2 border-slate-200">
                                            <TableHead className="font-bold text-slate-700">Nama Perusahaan</TableHead>
                                            <TableHead className="font-bold text-slate-700">Alamat</TableHead>
                                            <TableHead className="font-bold text-slate-700">Telepon</TableHead>
                                            <TableHead className="w-[80px] font-bold text-slate-700 text-right">Aksi</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {tenants.map((tenant) => (
                                            <TableRow key={tenant.id} className="hover:bg-slate-50 border-b border-slate-100">
                                                <TableCell className="font-semibold text-slate-800">{tenant.name}</TableCell>
                                                <TableCell className="text-slate-600">{tenant.address || '-'}</TableCell>
                                                <TableCell className="text-slate-600">{tenant.phone || '-'}</TableCell>
                                                <TableCell className="text-right">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-red-600 hover:bg-red-50 hover:text-red-700"
                                                        onClick={() => handleDeleteTenant(tenant.id, tenant.name)}
                                                        title="Hapus"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column: Add Tenant Form */}
                <div className="space-y-6">
                    <Card className="border-2 border-slate-200 shadow-md">
                        <CardHeader className="bg-slate-50 border-b border-slate-200">
                            <CardTitle className="text-slate-900">Tambah Perusahaan</CardTitle>
                        </CardHeader>
                        <CardContent className="p-6">
                            <form onSubmit={handleAddTenant} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name" className="text-sm font-medium text-slate-700">
                                        Nama Perusahaan <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        id="name"
                                        placeholder="Contoh: RS Sehat Selalu"
                                        value={newTenantName}
                                        onChange={(e) => setNewTenantName(e.target.value)}
                                        required
                                        className="h-10"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="address" className="text-sm font-medium text-slate-700">Alamat</Label>
                                    <Input
                                        id="address"
                                        placeholder="Alamat perusahaan"
                                        value={newTenantAddress}
                                        onChange={(e) => setNewTenantAddress(e.target.value)}
                                        className="h-10"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="phone" className="text-sm font-medium text-slate-700">Telepon</Label>
                                    <Input
                                        id="phone"
                                        placeholder="Nomor telepon"
                                        value={newTenantPhone}
                                        onChange={(e) => setNewTenantPhone(e.target.value)}
                                        className="h-10"
                                    />
                                </div>
                                <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={tenantSubmitting}>
                                    {tenantSubmitting ? (
                                        <>
                                            <Loader className="mr-2 h-4 w-4 animate-spin" />
                                            Menambahkan...
                                        </>
                                    ) : (
                                        <>
                                            <Plus className="mr-2 h-4 w-4" />
                                            Tambah Perusahaan
                                        </>
                                    )}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* Add Admin User Form */}
            <Card className="border-2 border-slate-200 shadow-md">
                <CardHeader className="bg-slate-50 border-b border-slate-200">
                    <CardTitle className="text-slate-900">Tambah Admin User untuk Perusahaan</CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                    <form onSubmit={handleAddAdminUser} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                        <div className="space-y-2">
                            <Label htmlFor="tenant-select" className="text-sm font-medium text-slate-700">
                                Pilih Perusahaan <span className="text-red-500">*</span>
                            </Label>
                            <Select value={selectedTenantId} onValueChange={setSelectedTenantId}>
                                <SelectTrigger className="h-10">
                                    <SelectValue placeholder="-- Pilih Perusahaan --" />
                                </SelectTrigger>
                                <SelectContent>
                                    {tenants.map((tenant) => (
                                        <SelectItem key={tenant.id} value={tenant.id}>{tenant.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="admin-name" className="text-sm font-medium text-slate-700">
                                Nama Admin <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                id="admin-name"
                                placeholder="Nama lengkap"
                                value={adminName}
                                onChange={(e) => setAdminName(e.target.value)}
                                required
                                className="h-10"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="admin-email" className="text-sm font-medium text-slate-700">
                                Email <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                id="admin-email"
                                type="email"
                                placeholder="admin@example.com"
                                value={adminEmail}
                                onChange={(e) => setAdminEmail(e.target.value)}
                                required
                                className="h-10"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="admin-password" className="text-sm font-medium text-slate-700">
                                Password <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                id="admin-password"
                                type="password"
                                placeholder="Masukkan password"
                                value={adminPassword}
                                onChange={(e) => setAdminPassword(e.target.value)}
                                required
                                className="h-10"
                            />
                        </div>
                        <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 h-10" disabled={adminSubmitting}>
                            {adminSubmitting ? (
                                <>
                                    <Loader className="mr-2 h-4 w-4 animate-spin" />
                                    Menambahkan...
                                </>
                            ) : (
                                <>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Tambah Admin
                                </>
                            )}
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {/* Admin Users List */}
            <Card className="border-2 border-slate-200 shadow-md">
                <CardHeader className="bg-slate-50 border-b border-slate-200">
                    <CardTitle className="text-slate-900">Daftar Admin Perusahaan</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    {usersLoading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader className="h-8 w-8 animate-spin text-blue-600" />
                            <span className="ml-3 text-slate-600 font-medium">Memuat admin...</span>
                        </div>
                    ) : users.length === 0 ? (
                        <div className="text-center py-12 text-slate-400">
                            <UserCheck className="w-12 h-12 mx-auto mb-3 opacity-50" />
                            <p className="text-sm">Belum ada admin perusahaan.</p>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-slate-100 hover:bg-slate-100 border-b-2 border-slate-200">
                                    <TableHead className="font-bold text-slate-700">Nama</TableHead>
                                    <TableHead className="font-bold text-slate-700">Email</TableHead>
                                    <TableHead className="font-bold text-slate-700">Perusahaan</TableHead>
                                    <TableHead className="font-bold text-slate-700">Role</TableHead>
                                    <TableHead className="w-[120px] font-bold text-slate-700 text-right">Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {users.map((user) => (
                                    editingUserId === user.id ? (
                                        <TableRow key={user.id} className="bg-blue-50">
                                            <TableCell colSpan={5} className="p-4">
                                                <form onSubmit={handleUpdateUser} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
                                                    <div>
                                                        <Label className="text-xs text-slate-600">Nama</Label>
                                                        <Input value={editingName} onChange={(e) => setEditingName(e.target.value)} className="h-9" />
                                                    </div>
                                                    <div>
                                                        <Label className="text-xs text-slate-600">Email</Label>
                                                        <Input type="email" value={editingEmail} onChange={(e) => setEditingEmail(e.target.value)} className="h-9" />
                                                    </div>
                                                    <div>
                                                        <Label className="text-xs text-slate-600">Password (kosongkan jika tidak diubah)</Label>
                                                        <Input type="password" value={editingPassword} onChange={(e) => setEditingPassword(e.target.value)} className="h-9" />
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <Button type="submit" disabled={editingSubmitting} size="sm" className="bg-blue-600 hover:bg-blue-700">
                                                            {editingSubmitting ? 'Menyimpan...' : 'Simpan'}
                                                        </Button>
                                                        <Button variant="outline" onClick={handleCancelEdit} size="sm">Batal</Button>
                                                    </div>
                                                </form>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        <TableRow key={user.id} className="hover:bg-slate-50 border-b border-slate-100">
                                            <TableCell className="font-semibold text-slate-800">{user.name}</TableCell>
                                            <TableCell className="text-slate-600">{user.email}</TableCell>
                                            <TableCell className="text-slate-600">{user.tenant?.name || '-'}</TableCell>
                                            <TableCell>
                                                <Badge variant="default" className="font-medium">Admin</Badge>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex gap-1 justify-end">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleStartEdit(user)}
                                                        className="h-8 w-8 text-blue-600 hover:bg-blue-50 hover:text-blue-700"
                                                        title="Edit"
                                                    >
                                                        <Edit2 className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-red-600 hover:bg-red-50 hover:text-red-700"
                                                        onClick={() => handleDeleteUser(user.id, user.name)}
                                                        title="Hapus"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default SuperAdminDashboard;
