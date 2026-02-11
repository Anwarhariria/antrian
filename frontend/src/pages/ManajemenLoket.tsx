import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, Search, Loader, AlertCircle, Monitor } from "lucide-react";

interface Counter {
  id: string;
  name: string;
  service_id: string;
  tenant_id: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface Service {
  id: string;
  name: string;
  tenant_id: string;
}

export default function ManajemenLoket() {
  const { user } = useAuth();
  const [counters, setCounters] = useState<Counter[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Counter | null>(null);
  const [form, setForm] = useState({ name: "", service_id: "" });
  const [saving, setSaving] = useState(false);

  // Fetch data
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [countersRes, servicesRes] = await Promise.all([
        api.get('/counters'),
        api.get('/services')
      ]);
      setCounters(countersRes.data.data || countersRes.data);
      setServices(servicesRes.data.data || servicesRes.data);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error && 'response' in err
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
        : undefined;
      setError(errorMessage || 'Gagal memuat data');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = counters.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const openNew = () => {
    setEditing(null);
    setForm({ name: "", service_id: services[0]?.id ?? "" });
    setDialogOpen(true);
  };

  const openEdit = (counter: Counter) => {
    setEditing(counter);
    setForm({ name: counter.name, service_id: counter.service_id });
    setDialogOpen(true);
  };

  const save = async () => {
    if (!form.name || !form.service_id) {
      alert("Nama loket dan layanan harus diisi");
      return;
    }

    try {
      setSaving(true);
      if (editing) {
        await api.put(`/counters/${editing.id}`, {
          name: form.name,
          service_id: form.service_id
        });
      } else {
        await api.post('/counters', {
          name: form.name,
          service_id: form.service_id
        });
      }
      await fetchData();
      setDialogOpen(false);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error && 'response' in err
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
        : undefined;
      setError(errorMessage || 'Gagal menyimpan');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus loket ini?')) return;
    try {
      await api.delete(`/counters/${id}`);
      await fetchData();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error && 'response' in err
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
        : undefined;
      setError(errorMessage || 'Gagal menghapus');
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50/50 p-6 gap-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Manajemen Loket</h1>
          <p className="text-slate-500 mt-1">Kelola loket pelayanan dan konfigurasi</p>
        </div>
        <Button
          onClick={openNew}
          disabled={loading}
          className="gap-2 bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Tambah Loket
        </Button>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 animate-in fade-in slide-in-from-top-1">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <span className="flex-1">{error}</span>
          <button onClick={fetchData} className="underline font-semibold hover:text-red-800">
            Coba Lagi
          </button>
        </div>
      )}

      {/* Search Bar */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input
          placeholder="Cari loket..."
          className="pl-9 h-10 border-slate-300"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader className="h-8 w-8 animate-spin text-blue-600" />
          <span className="ml-3 text-slate-600 font-medium">Memuat loket...</span>
        </div>
      ) : (
        <Card className="border-2 border-slate-200 shadow-md">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-100 hover:bg-slate-100 border-b-2 border-slate-200">
                  <TableHead className="font-bold text-slate-700">Nama Loket</TableHead>
                  <TableHead className="font-bold text-slate-700">Layanan</TableHead>
                  <TableHead className="font-bold text-slate-700">Status</TableHead>
                  <TableHead className="w-[120px] font-bold text-slate-700 text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-12 text-slate-400">
                      <Monitor className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p className="text-sm">
                        {search ? "Tidak ada loket yang cocok dengan pencarian" : "Tidak ada loket. Buat loket baru."}
                      </p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((c) => (
                    <TableRow key={c.id} className="hover:bg-slate-50 border-b border-slate-100">
                      <TableCell className="font-semibold text-slate-800">{c.name}</TableCell>
                      <TableCell className="text-slate-600">
                        {services.find(s => s.id === c.service_id)?.name || '-'}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={c.is_active ? "default" : "secondary"}
                          className="font-medium"
                        >
                          {c.is_active ? 'Aktif' : 'Nonaktif'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-1 justify-end">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => openEdit(c)}
                            title="Edit"
                            className="h-8 w-8 text-blue-600 hover:bg-blue-50 hover:text-blue-700"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleDelete(c.id)}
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
              {editing ? "Edit Loket" : "Tambah Loket Baru"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-medium text-slate-700">Nama Loket</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Contoh: Loket 1, Loket A"
                disabled={saving}
                className="h-10"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="service" className="text-sm font-medium text-slate-700">Layanan</Label>
              <Select
                value={form.service_id}
                onValueChange={(v) => setForm({ ...form, service_id: v })}
                disabled={saving}
              >
                <SelectTrigger className="h-10">
                  <SelectValue placeholder="Pilih layanan" />
                </SelectTrigger>
                <SelectContent>
                  {services.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {services.length === 0 && (
                <p className="text-xs text-amber-600">⚠️ Tidak ada layanan tersedia. Buat layanan terlebih dahulu.</p>
              )}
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
              disabled={saving || !form.name || !form.service_id}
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
