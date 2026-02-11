import { useState, useEffect } from "react";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Pencil, Trash2, Loader, AlertCircle, Briefcase } from "lucide-react";

interface Service {
  id: string;
  name: string;
  prefix?: string;
  digit_count?: number;
  is_active?: boolean;
}

export default function ManajemenLayanan() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", prefix: "", digit_count: 3, is_active: true });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const response = await api.get("/services");
      setServices(response.data.data || response.data);
      setError(null);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error && 'response' in err
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
        : undefined;
      setError(errorMessage || "Gagal memuat layanan");
    } finally {
      setLoading(false);
    }
  };

  const openNew = () => {
    setEditing(null);
    setForm({ name: "", prefix: "", digit_count: 3, is_active: true });
    setDialogOpen(true);
  };

  const openEdit = (service: Service) => {
    setEditing(service.id);
    setForm({
      name: service.name,
      prefix: service.prefix || "",
      digit_count: service.digit_count || 3,
      is_active: service.is_active !== false,
    });
    setDialogOpen(true);
  };

  const save = async () => {
    try {
      if (!form.name) {
        alert("Nama layanan harus diisi");
        return;
      }

      setSaving(true);

      if (editing) {
        await api.put(`/services/${editing}`, form);
      } else {
        await api.post("/services", form);
      }

      setDialogOpen(false);
      await fetchServices();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error && 'response' in err
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
        : undefined;
      alert(errorMessage || "Gagal menyimpan layanan");
    } finally {
      setSaving(false);
    }
  };

  const deleteService = async (id: string) => {
    if (!confirm("Yakin ingin menghapus layanan ini?")) return;

    try {
      await api.delete(`/services/${id}`);
      await fetchServices();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error && 'response' in err
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
        : undefined;
      alert(errorMessage || "Gagal menghapus layanan");
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50/50 p-6 gap-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Manajemen Layanan</h1>
          <p className="text-slate-500 mt-1">Kelola layanan dan konfigurasi nomor antrian</p>
        </div>
        <Button
          onClick={openNew}
          disabled={loading}
          className="gap-2 bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Layanan Baru
        </Button>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 animate-in fade-in slide-in-from-top-1">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <span className="flex-1">{error}</span>
          <button onClick={fetchServices} className="underline font-semibold hover:text-red-800">
            Coba Lagi
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader className="h-8 w-8 animate-spin text-blue-600" />
          <span className="ml-3 text-slate-600 font-medium">Memuat layanan...</span>
        </div>
      ) : (
        <Card className="border-2 border-slate-200 shadow-md">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-100 hover:bg-slate-100 border-b-2 border-slate-200">
                  <TableHead className="font-bold text-slate-700">Nama Layanan</TableHead>
                  <TableHead className="font-bold text-slate-700">Prefix</TableHead>
                  <TableHead className="font-bold text-slate-700">Digit Angka</TableHead>
                  <TableHead className="font-bold text-slate-700">Status Aktif</TableHead>
                  <TableHead className="w-[120px] font-bold text-slate-700 text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {services.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-12 text-slate-400">
                      <Briefcase className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p className="text-sm">Tidak ada layanan. Buat layanan baru.</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  services.map((service) => (
                    <TableRow key={service.id} className="hover:bg-slate-50 border-b border-slate-100">
                      <TableCell className="font-semibold text-slate-800">{service.name}</TableCell>
                      <TableCell className="font-mono text-slate-600 font-medium">
                        {service.prefix || <span className="text-slate-400">-</span>}
                      </TableCell>
                      <TableCell className="text-slate-600">{service.digit_count || 3}</TableCell>
                      <TableCell>
                        <Switch
                          checked={service.is_active !== false}
                          onCheckedChange={async (checked) => {
                            try {
                              await api.put(`/services/${service.id}`, {
                                is_active: checked,
                              });
                              await fetchServices();
                            } catch (err: unknown) {
                              const errorMessage = err instanceof Error && 'response' in err
                                ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
                                : undefined;
                              alert(errorMessage || "Gagal mengubah status");
                            }
                          }}
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-1 justify-end">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => openEdit(service)}
                            title="Edit"
                            className="h-8 w-8 text-blue-600 hover:bg-blue-50 hover:text-blue-700"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => deleteService(service.id)}
                            title="Hapus"
                            className="h-8 w-8 text-red-600 hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[500px]" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle className="text-xl">
              {editing ? "Edit Layanan" : "Tambah Layanan Baru"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-medium text-slate-700">Nama Layanan</Label>
              <Input
                id="name"
                placeholder="Contoh: Poli Umum, Laboratorium"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                disabled={saving}
                className="h-10"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="prefix" className="text-sm font-medium text-slate-700">Prefix Huruf</Label>
              <Input
                id="prefix"
                placeholder="Contoh: A, B, C (opsional)"
                maxLength={2}
                value={form.prefix}
                onChange={(e) =>
                  setForm({ ...form, prefix: e.target.value.toUpperCase() })
                }
                disabled={saving}
                className="h-10 font-mono"
              />
              <p className="text-xs text-slate-500">Huruf awalan untuk nomor antrian (maksimal 2 karakter)</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="digit_count" className="text-sm font-medium text-slate-700">Jumlah Digit Angka</Label>
              <Input
                id="digit_count"
                type="number"
                min={1}
                max={5}
                value={form.digit_count}
                onChange={(e) =>
                  setForm({ ...form, digit_count: parseInt(e.target.value) || 3 })
                }
                disabled={saving}
                className="h-10"
              />
              <p className="text-xs text-slate-500">Jumlah digit angka pada nomor antrian (1-5)</p>
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
              <div>
                <Label htmlFor="is_active" className="text-sm font-medium text-slate-700 cursor-pointer">Status Aktif</Label>
                <p className="text-xs text-slate-500 mt-0.5">Layanan dapat digunakan untuk antrian</p>
              </div>
              <Switch
                id="is_active"
                checked={form.is_active}
                onCheckedChange={(checked) => setForm({ ...form, is_active: checked })}
                disabled={saving}
              />
            </div>
          </div>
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
              disabled={saving || !form.name}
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
