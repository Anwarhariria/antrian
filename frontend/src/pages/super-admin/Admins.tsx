import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Trash2, Plus, AlertCircle, Loader, Edit2, UserCheck, RefreshCw, Users } from 'lucide-react';

interface Tenant {
    id: string;
    name: string;
}

interface User {
    id: string;
    name: string;
    email: string;
    role: string;
    tenant_id?: string;
    tenant?: Tenant;
}

const AdminsPage = () => {
    const [tenants, setTenants] = useState<Tenant[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Form state - Add Admin
    const [selectedTenantId, setSelectedTenantId] = useState('');
    const [adminName, setAdminName] = useState('');
    const [adminEmail, setAdminEmail] = useState('');
    const [adminPassword, setAdminPassword] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // Edit user state
    const [editingUserId, setEditingUserId] = useState<string | null>(null);
    const [editingName, setEditingName] = useState('');
    const [editingEmail, setEditingEmail] = useState('');
    const [editingPassword, setEditingPassword] = useState('');
    const [editingSubmitting, setEditingSubmitting] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);
            const [tenantsRes, usersRes] = await Promise.all([
                api.get('/tenants'),
                api.get('/users')
            ]);

            setTenants(tenantsRes.data.data || tenantsRes.data);
            const all = usersRes.data.data || usersRes.data;
            const admins = Array.isArray(all.data || all) ? (all.data || all) : all;
            setUsers((admins as User[]).filter((u) => u.role === 'admin'));
        } catch (err: unknown) {
            const errorMessage = err instanceof Error && 'response' in err
                ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
                : undefined;
            setError(errorMessage || 'Failed to fetch data');
            console.error('Error fetching data:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleAddAdmin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedTenantId || !adminName.trim() || !adminEmail.trim() || !adminPassword.trim()) {
            setError('Semua field harus diisi');
            return;
        }

        setSubmitting(true);
        setError(null);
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
            await fetchData();
        } catch (err: unknown) {
            const errorMessage = err instanceof Error && 'response' in err
                ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
                : undefined;
            setError(errorMessage || 'Failed to add admin user');
            console.error('Failed to add admin user:', err);
        } finally {
            setSubmitting(false);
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
            setError(errorMessage || 'Failed to delete user');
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
            setError(errorMessage || 'Failed to update user');
            console.error('Failed to update user:', err);
        } finally {
            setEditingSubmitting(false);
        }
    };

    return (
        <div className="flex flex-col gap-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Manajemen Admin</h1>
                    <p className="text-slate-500 mt-1">Kelola akun admin untuk setiap perusahaan</p>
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

            {/* Error Message */}
            {error && (
                <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                    <AlertCircle className="h-5 w-5 flex-shrink-0" />
                    <span className="flex-1">{error}</span>
                    <button
                        onClick={() => setError(null)}
                        className="underline font-semibold hover:text-red-800"
                    >
                        Tutup
                    </button>
                </div>
            )}

            {/* Add Admin Form */}
            <Card className="border-2 border-slate-200 shadow-md">
                <CardHeader className="bg-slate-50 border-b border-slate-200">
                    <CardTitle className="text-slate-900 flex items-center gap-2">
                        <Plus className="h-5 w-5" />
                        Tambah Admin User untuk Perusahaan
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                    <form onSubmit={handleAddAdmin} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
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
                        <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 h-10" disabled={submitting}>
                            {submitting ? (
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
                    <CardTitle className="text-slate-900 flex items-center gap-2">
                        <Users className="h-5 w-5" />
                        Daftar Admin Perusahaan ({users.length})
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader className="h-8 w-8 animate-spin text-blue-600" />
                            <span className="ml-3 text-slate-600 font-medium">Memuat admin...</span>
                        </div>
                    ) : users.length === 0 ? (
                        <div className="text-center py-12 text-slate-400">
                            <UserCheck className="w-12 h-12 mx-auto mb-3 opacity-50" />
                            <p className="text-sm">Belum ada admin perusahaan.</p>
                            <p className="text-xs mt-1">Tambahkan admin baru menggunakan form di atas.</p>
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

export default AdminsPage;
