import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Trash2, Plus, AlertCircle, Loader, Building2, RefreshCw, Edit2 } from 'lucide-react';

interface Tenant {
    id: string;
    name: string;
    address?: string;
    phone?: string;
}

const TenantsPage = () => {
    const [tenants, setTenants] = useState<Tenant[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Form state
    const [newTenantName, setNewTenantName] = useState('');
    const [newTenantAddress, setNewTenantAddress] = useState('');
    const [newTenantPhone, setNewTenantPhone] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchTenants();
    }, []);

    const fetchTenants = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await api.get('/tenants');
            setTenants(response.data.data || response.data);
        } catch (err: unknown) {
            const errorMessage = err instanceof Error && 'response' in err
                ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
                : undefined;
            setError(errorMessage || 'Failed to fetch tenants');
            console.error('Error fetching tenants:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleAddTenant = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTenantName.trim()) return;

        setSubmitting(true);
        setError(null);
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
            setError(errorMessage || 'Failed to add tenant');
            console.error('Failed to add tenant:', err);
        } finally {
            setSubmitting(false);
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
            setError(errorMessage || 'Failed to delete tenant');
            console.error('Failed to delete tenant:', err);
        }
    };

    return (
        <div className="flex flex-col gap-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Manajemen Perusahaan</h1>
                    <p className="text-slate-500 mt-1">Kelola data perusahaan/instansi yang terdaftar dalam sistem</p>
                </div>
                <Button
                    onClick={fetchTenants}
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

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Left Column: Tenant List */}
                <div className="lg:col-span-2">
                    <Card className="border-2 border-slate-200 shadow-md">
                        <CardHeader className="bg-slate-50 border-b border-slate-200">
                            <CardTitle className="text-slate-900 flex items-center gap-2">
                                <Building2 className="h-5 w-5" />
                                Daftar Perusahaan ({tenants.length})
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            {loading ? (
                                <div className="flex items-center justify-center py-12">
                                    <Loader className="h-8 w-8 animate-spin text-blue-600" />
                                    <span className="ml-3 text-slate-600 font-medium">Memuat perusahaan...</span>
                                </div>
                            ) : tenants.length === 0 ? (
                                <div className="text-center py-12 text-slate-400">
                                    <Building2 className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                    <p className="text-sm">Belum ada perusahaan yang terdaftar.</p>
                                    <p className="text-xs mt-1">Tambahkan perusahaan baru menggunakan form di sebelah kanan.</p>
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
                <div>
                    <Card className="border-2 border-slate-200 shadow-md sticky top-6">
                        <CardHeader className="bg-slate-50 border-b border-slate-200">
                            <CardTitle className="text-slate-900 flex items-center gap-2">
                                <Plus className="h-5 w-5" />
                                Tambah Perusahaan
                            </CardTitle>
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
                                    <p className="text-xs text-slate-500">Nama resmi perusahaan/instansi</p>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="address" className="text-sm font-medium text-slate-700">Alamat</Label>
                                    <Input
                                        id="address"
                                        placeholder="Alamat lengkap perusahaan"
                                        value={newTenantAddress}
                                        onChange={(e) => setNewTenantAddress(e.target.value)}
                                        className="h-10"
                                    />
                                    <p className="text-xs text-slate-500">Alamat kantor/lokasi perusahaan</p>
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
                                    <p className="text-xs text-slate-500">Nomor yang bisa dihubungi</p>
                                </div>
                                <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 h-11" disabled={submitting}>
                                    {submitting ? (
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
        </div>
    );
};

export default TenantsPage;
