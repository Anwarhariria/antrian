import { useState, useEffect } from "react";
import api from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Loader, AlertCircle, ListOrdered, RefreshCw } from "lucide-react";

interface Queue {
  id: string;
  number: string;
  status: string;
  service_id: string;
  counter_id?: string;
  tenant_id?: string;
  created_at?: string;
}

interface Service {
  id: string;
  name: string;
}

interface Counter {
  id: string;
  name: string;
}

const statusVariants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  waiting: "secondary",
  called: "default",
  completed: "outline",
  skipped: "destructive",
};

const statusLabels: Record<string, string> = {
  waiting: "Menunggu",
  called: "Dipanggil",
  completed: "Selesai",
  skipped: "Dilewati",
};

export default function DaftarAntrian() {
  const [queues, setQueues] = useState<Queue[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [counters, setCounters] = useState<Counter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterService, setFilterService] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      const [queuesRes, servicesRes, countersRes] = await Promise.all([
        api.get('/queues'),
        api.get('/services'),
        api.get('/counters')
      ]);
      setQueues(queuesRes.data.data || queuesRes.data);
      setServices(servicesRes.data.data || servicesRes.data);
      setCounters(countersRes.data.data || countersRes.data);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error && 'response' in err
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
        : undefined;
      setError(errorMessage || 'Gagal memuat data');
      console.error('Error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const filtered = queues.filter((q) => {
    if (filterService && q.service_id !== filterService) return false;
    if (filterStatus && q.status !== filterStatus) return false;
    return true;
  });

  return (
    <div className="flex flex-col h-full bg-slate-50/50 p-6 gap-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Daftar Antrian</h1>
          <p className="text-slate-500 mt-1">Pantau semua antrian secara real-time</p>
        </div>
        <Button
          onClick={() => fetchData(true)}
          disabled={refreshing}
          variant="outline"
          className="gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 animate-in fade-in slide-in-from-top-1">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <span className="flex-1">{error}</span>
          <button onClick={() => fetchData()} className="underline font-semibold hover:text-red-800">
            Coba Lagi
          </button>
        </div>
      )}

      {/* Filters */}
      <Card className="border-2 border-slate-200">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex-1 min-w-[200px]">
              <Select
                value={filterService === "" ? "__all__" : filterService}
                onValueChange={(v) => setFilterService(v === "__all__" ? "" : v)}
              >
                <SelectTrigger className="h-10">
                  <SelectValue placeholder="Semua Layanan" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">Semua Layanan</SelectItem>
                  {services.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 min-w-[200px]">
              <Select
                value={filterStatus === "" ? "__all__" : filterStatus}
                onValueChange={(v) => setFilterStatus(v === "__all__" ? "" : v)}
              >
                <SelectTrigger className="h-10">
                  <SelectValue placeholder="Semua Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">Semua Status</SelectItem>
                  <SelectItem value="waiting">Menunggu</SelectItem>
                  <SelectItem value="called">Dipanggil</SelectItem>
                  <SelectItem value="completed">Selesai</SelectItem>
                  <SelectItem value="skipped">Dilewati</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {(filterService || filterStatus) && (
              <Button
                variant="ghost"
                onClick={() => {
                  setFilterService("");
                  setFilterStatus("");
                }}
                className="text-slate-600 hover:text-slate-900"
              >
                Reset Filter
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader className="h-8 w-8 animate-spin text-blue-600" />
          <span className="ml-3 text-slate-600 font-medium">Memuat antrian...</span>
        </div>
      ) : (
        <Card className="border-2 border-slate-200 shadow-md">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-100 hover:bg-slate-100 border-b-2 border-slate-200">
                  <TableHead className="font-bold text-slate-700">No. Antrian</TableHead>
                  <TableHead className="font-bold text-slate-700">Layanan</TableHead>
                  <TableHead className="font-bold text-slate-700">Loket</TableHead>
                  <TableHead className="font-bold text-slate-700">Status</TableHead>
                  <TableHead className="font-bold text-slate-700">Waktu Daftar</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-12 text-slate-400">
                      <ListOrdered className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p className="text-sm">
                        {filterService || filterStatus
                          ? "Tidak ada antrian yang cocok dengan filter"
                          : "Tidak ada antrian"}
                      </p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((q) => (
                    <TableRow key={q.id} className="hover:bg-slate-50 border-b border-slate-100">
                      <TableCell className="font-bold text-slate-800 text-lg">
                        {q.number}
                      </TableCell>
                      <TableCell className="text-slate-600">
                        {services.find(s => s.id === q.service_id)?.name || '-'}
                      </TableCell>
                      <TableCell className="text-slate-600">
                        {counters.find(c => c.id === q.counter_id)?.name || <span className="text-slate-400">-</span>}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={statusVariants[q.status] || "secondary"}
                          className="font-medium"
                        >
                          {statusLabels[q.status] || q.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-slate-500">
                        {q.created_at ? new Date(q.created_at).toLocaleString('id-ID', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        }) : '-'}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Summary */}
      {!loading && filtered.length > 0 && (
        <div className="flex gap-4 text-sm text-slate-600">
          <span>Total: <strong className="text-slate-900">{filtered.length}</strong> antrian</span>
          <span>•</span>
          <span>Menunggu: <strong className="text-amber-600">{filtered.filter(q => q.status === 'waiting').length}</strong></span>
          <span>•</span>
          <span>Dipanggil: <strong className="text-blue-600">{filtered.filter(q => q.status === 'called').length}</strong></span>
          <span>•</span>
          <span>Selesai: <strong className="text-green-600">{filtered.filter(q => q.status === 'completed').length}</strong></span>
        </div>
      )}
    </div>
  );
}
