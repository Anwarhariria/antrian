import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Plus, Trash2, Edit2, Loader, RefreshCw, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface Operator {
    id: string;
    name: string;
    email: string;
    role: string;
    tenant_id?: string;
}

export default function UserManagement() {
    const { user } = useAuth();
    const { toast } = useToast();
    const [operators, setOperators] = useState<Operator[]>([]);
    const [loading, setLoading] = useState(true);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    // Add operator form
    const [newName, setNewName] = useState("");
    const [newEmail, setNewEmail] = useState("");
    const [newPassword, setNewPassword] = useState("");

    // Edit operator form
    const [editingOperator, setEditingOperator] = useState<Operator | null>(null);
    const [editName, setEditName] = useState("");
    const [editEmail, setEditEmail] = useState("");
    const [editPassword, setEditPassword] = useState("");

    useEffect(() => {
        fetchOperators();
    }, []);

    const fetchOperators = async () => {
        try {
            setLoading(true);
            const response = await api.get('/users');
            const allUsers = response.data.data || response.data;
            const usersList = Array.isArray(allUsers.data || allUsers) ? (allUsers.data || allUsers) : allUsers;

            // Filter hanya operator untuk tenant ini
            const ops = (usersList as Operator[]).filter((u) =>
                u.role === 'operator' && u.tenant_id === user?.tenant_id
            );
            setOperators(ops);
        } catch (error) {
            console.error('Failed to fetch operators:', error);
            toast({
                title: "Error",
                description: "Gagal memuat data operator",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleAddOperator = async () => {
        if (!newName.trim() || !newEmail.trim() || !newPassword.trim()) {
            toast({
                title: "Error",
                description: "Semua field harus diisi",
                variant: "destructive",
            });
            return;
        }

        setSubmitting(true);
        try {
            await api.post('/users', {
                name: newName,
                email: newEmail,
                password: newPassword,
                role: 'operator',
                tenant_id: user?.tenant_id,
            });

            toast({
                title: "Berhasil",
                description: "Operator berhasil ditambahkan",
            });

            setNewName("");
            setNewEmail("");
            setNewPassword("");
            setDialogOpen(false);
            await fetchOperators();
        } catch (error: any) {
            console.error('Failed to add operator:', error);
            toast({
                title: "Error",
                description: error.response?.data?.message || "Gagal menambahkan operator",
                variant: "destructive",
            });
        } finally {
            setSubmitting(false);
        }
    };

    const handleEditOperator = (operator: Operator) => {
        setEditingOperator(operator);
        setEditName(operator.name);
        setEditEmail(operator.email);
        setEditPassword("");
        setEditDialogOpen(true);
    };

    const handleUpdateOperator = async () => {
        if (!editingOperator || !editName.trim() || !editEmail.trim()) {
            toast({
                title: "Error",
                description: "Nama dan email harus diisi",
                variant: "destructive",
            });
            return;
        }

        setSubmitting(true);
        try {
            const payload: any = { name: editName, email: editEmail };
            if (editPassword.trim()) {
                payload.password = editPassword;
            }

            await api.put(`/users/${editingOperator.id}`, payload);

            toast({
                title: "Berhasil",
                description: "Data operator berhasil diupdate",
            });

            setEditDialogOpen(false);
            setEditingOperator(null);
            await fetchOperators();
        } catch (error: any) {
            console.error('Failed to update operator:', error);
            toast({
                title: "Error",
                description: error.response?.data?.message || "Gagal mengupdate operator",
                variant: "destructive",
            });
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteOperator = async (id: string, name: string) => {
        if (!confirm(`Apakah anda yakin ingin menghapus operator "${name}"?`)) return;

        try {
            await api.delete(`/users/${id}`);
            toast({
                title: "Berhasil",
                description: "Operator berhasil dihapus",
            });
            await fetchOperators();
        } catch (error: any) {
            console.error('Failed to delete operator:', error);
            toast({
                title: "Error",
                description: error.response?.data?.message || "Gagal menghapus operator",
                variant: "destructive",
            });
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Manajemen Pengguna</h1>
                    <p className="text-slate-500 mt-1">Kelola akun operator loket untuk perusahaan Anda</p>
                </div>
                <div className="flex gap-2">
                    <Button onClick={fetchOperators} variant="outline" className="gap-2">
                        <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                        Refresh
                    </Button>
                    <Button onClick={() => setDialogOpen(true)} className="gap-2">
                        <Plus className="h-4 w-4" />
                        Tambah Operator
                    </Button>
                </div>
            </div>

            <Card className="border-2 border-slate-200 shadow-md">
                <CardHeader className="bg-slate-50 border-b border-slate-200">
                    <CardTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5" />
                        Daftar Operator ({operators.length})
                    </CardTitle>
                    <CardDescription>Akun operator yang terdaftar untuk instansi ini</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader className="h-8 w-8 animate-spin text-blue-600" />
                            <span className="ml-3 text-slate-600 font-medium">Memuat operator...</span>
                        </div>
                    ) : operators.length === 0 ? (
                        <div className="text-center py-12 text-slate-400">
                            <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                            <p className="text-sm">Belum ada operator yang terdaftar.</p>
                            <p className="text-xs mt-1">Tambahkan operator baru menggunakan tombol di atas.</p>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-slate-100 hover:bg-slate-100 border-b-2 border-slate-200">
                                    <TableHead className="font-bold text-slate-700">Nama</TableHead>
                                    <TableHead className="font-bold text-slate-700">Email</TableHead>
                                    <TableHead className="font-bold text-slate-700">Role</TableHead>
                                    <TableHead className="w-[120px] font-bold text-slate-700 text-right">Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {operators.map((operator) => (
                                    <TableRow key={operator.id} className="hover:bg-slate-50 border-b border-slate-100">
                                        <TableCell className="font-semibold text-slate-800">{operator.name}</TableCell>
                                        <TableCell className="text-slate-600">{operator.email}</TableCell>
                                        <TableCell>
                                            <Badge variant="secondary" className="font-medium">Operator</Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex gap-1 justify-end">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleEditOperator(operator)}
                                                    className="h-8 w-8 text-blue-600 hover:bg-blue-50 hover:text-blue-700"
                                                    title="Edit"
                                                >
                                                    <Edit2 className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-red-600 hover:bg-red-50 hover:text-red-700"
                                                    onClick={() => handleDeleteOperator(operator.id, operator.name)}
                                                    title="Hapus"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            {/* Add Operator Dialog */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Tambah Operator Baru</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="add-name">Nama Lengkap <span className="text-red-500">*</span></Label>
                            <Input
                                id="add-name"
                                placeholder="Masukkan nama lengkap"
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="add-email">Email <span className="text-red-500">*</span></Label>
                            <Input
                                id="add-email"
                                type="email"
                                placeholder="operator@example.com"
                                value={newEmail}
                                onChange={(e) => setNewEmail(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="add-password">Password <span className="text-red-500">*</span></Label>
                            <Input
                                id="add-password"
                                type="password"
                                placeholder="Masukkan password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                            />
                            <p className="text-xs text-slate-500">Minimal 8 karakter</p>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
                        <Button onClick={handleAddOperator} disabled={submitting}>
                            {submitting ? (
                                <>
                                    <Loader className="mr-2 h-4 w-4 animate-spin" />
                                    Menyimpan...
                                </>
                            ) : (
                                'Simpan'
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit Operator Dialog */}
            <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Operator</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="edit-name">Nama Lengkap <span className="text-red-500">*</span></Label>
                            <Input
                                id="edit-name"
                                placeholder="Masukkan nama lengkap"
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-email">Email <span className="text-red-500">*</span></Label>
                            <Input
                                id="edit-email"
                                type="email"
                                placeholder="operator@example.com"
                                value={editEmail}
                                onChange={(e) => setEditEmail(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-password">Password Baru</Label>
                            <Input
                                id="edit-password"
                                type="password"
                                placeholder="Kosongkan jika tidak ingin mengubah"
                                value={editPassword}
                                onChange={(e) => setEditPassword(e.target.value)}
                            />
                            <p className="text-xs text-slate-500">Kosongkan jika tidak ingin mengubah password</p>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setEditDialogOpen(false)}>Batal</Button>
                        <Button onClick={handleUpdateOperator} disabled={submitting}>
                            {submitting ? (
                                <>
                                    <Loader className="mr-2 h-4 w-4 animate-spin" />
                                    Menyimpan...
                                </>
                            ) : (
                                'Update'
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
