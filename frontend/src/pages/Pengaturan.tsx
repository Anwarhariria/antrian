import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Pencil, Loader, AlertCircle, Building2, MapPin, Phone } from "lucide-react";

interface Tenant {
  id: string;
  name: string;
  address?: string;
  phone?: string;
}

export default function Pengaturan() {
  const { user } = useAuth();
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<Tenant | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchTenant();
  }, []);

  const fetchTenant = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get("/tenants");
      const tenants = response.data.data || response.data;
      const currentTenant = tenants[0];
      setTenant(currentTenant);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error && 'response' in err
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
        : undefined;
      setError(errorMessage || "Gagal memuat informasi instansi");
    } finally {
      setLoading(false);
    }
  };

  const openEdit = () => {
    if (tenant) {
      setForm({ ...tenant });
      setDialogOpen(true);
    }
  };

  const save = async () => {
    if (!tenant || !form) return;

    try {
      setSaving(true);
      await api.put(`/tenants/${tenant.id}`, {
        name: form.name,
        address: form.address,
        phone: form.phone,
      });
      setTenant(form);
      setDialogOpen(false);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error && 'response' in err
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
        : undefined;
      alert(errorMessage || "Gagal menyimpan pengaturan");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50/50 p-6 gap-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Pengaturan Instansi</h1>
          <p className="text-slate-500 mt-1">Kelola informasi instansi Anda</p>
        </div>
        {tenant && (
          <Button
            onClick={openEdit}
            disabled={loading}
            className="gap-2 bg-blue-600 hover:bg-blue-700"
          >
            <Pencil className="h-4 w-4" />
            Edit Informasi
          </Button>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 animate-in fade-in slide-in-from-top-1">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <span className="flex-1">{error}</span>
          <button onClick={fetchTenant} className="underline font-semibold hover:text-red-800">
            Coba Lagi
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader className="h-8 w-8 animate-spin text-blue-600" />
          <span className="ml-3 text-slate-600 font-medium">Memuat pengaturan...</span>
        </div>
      ) : tenant ? (
        <Card className="border-2 border-slate-200 shadow-md">
          <CardContent className="p-8">
            <div className="space-y-6">

              {/* Nama Instansi */}
              <div className="flex items-start gap-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
                <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Building2 className="h-6 w-6 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-500 mb-1">Nama Instansi</p>
                  <p className="text-lg font-semibold text-slate-900">{tenant.name}</p>
                </div>
              </div>

              {/* Alamat */}
              <div className="flex items-start gap-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
                <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <MapPin className="h-6 w-6 text-green-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-500 mb-1">Alamat</p>
                  <p className="text-lg font-semibold text-slate-900">
                    {tenant.address || <span className="text-slate-400 font-normal">Belum diatur</span>}
                  </p>
                </div>
              </div>

              {/* Nomor Telepon */}
              <div className="flex items-start gap-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
                <div className="h-12 w-12 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Phone className="h-6 w-6 text-purple-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-500 mb-1">Nomor Telepon</p>
                  <p className="text-lg font-semibold text-slate-900">
                    {tenant.phone || <span className="text-slate-400 font-normal">Belum diatur</span>}
                  </p>
                </div>
              </div>

            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-2 border-slate-200 shadow-md">
          <CardContent className="p-12 text-center">
            <Building2 className="w-16 h-16 mx-auto mb-4 text-slate-300" />
            <p className="text-slate-400 text-lg">Tidak ada data instansi</p>
          </CardContent>
        </Card>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[500px]" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle className="text-xl">Edit Informasi Instansi</DialogTitle>
          </DialogHeader>
          {form && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium text-slate-700">
                  Nama Instansi <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Contoh: RS Sehat Selalu"
                  disabled={saving}
                  className="h-10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address" className="text-sm font-medium text-slate-700">Alamat</Label>
                <Input
                  id="address"
                  value={form.address || ""}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Masukkan alamat lengkap instansi"
                  disabled={saving}
                  className="h-10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-sm font-medium text-slate-700">Nomor Telepon</Label>
                <Input
                  id="phone"
                  value={form.phone || ""}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="Contoh: 0812-3456-7890"
                  disabled={saving}
                  className="h-10"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={saving}
            >
              Batal
            </Button>
            <Button
              onClick={save}
              disabled={saving || !form?.name}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {saving ? "Menyimpan..." : "Simpan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
