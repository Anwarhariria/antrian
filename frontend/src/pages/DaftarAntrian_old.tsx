import { useState } from "react";
import { useQueue } from "@/contexts/QueueContext";
import { getServiceName, getCounterName } from "@/data/queue-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { X } from "lucide-react";
import type { QueueStatus } from "@/data/queue-data";

const statusColors: Record<QueueStatus, string> = {
  menunggu: "bg-amber-100 text-amber-800",
  dipanggil: "bg-blue-100 text-blue-800",
  selesai: "bg-emerald-100 text-emerald-800",
  dilewati: "bg-red-100 text-red-800",
};

export default function DaftarAntrian() {
  const { queues, services, counters } = useQueue();
  const [filterService, setFilterService] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("");

  const filtered = queues.filter((q) => {
    if (filterService && q.serviceId !== filterService) return false;
    if (filterStatus && q.status !== filterStatus) return false;
    return true;
  });

  const hasFilters = filterService || filterStatus;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Daftar Antrian</h1>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <Select value={filterService} onValueChange={setFilterService}>
          <SelectTrigger className="w-[180px]"><SelectValue placeholder="Semua Layanan" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Layanan</SelectItem>
            {services.map((s) => (
              <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-[180px]"><SelectValue placeholder="Semua Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Status</SelectItem>
            <SelectItem value="menunggu">Menunggu</SelectItem>
            <SelectItem value="dipanggil">Dipanggil</SelectItem>
            <SelectItem value="selesai">Selesai</SelectItem>
            <SelectItem value="dilewati">Dilewati</SelectItem>
          </SelectContent>
        </Select>
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={() => { setFilterService(""); setFilterStatus(""); }}>
            <X className="h-4 w-4 mr-1" /> Reset
          </Button>
        )}
      </div>

      {/* Active filter badges */}
      {hasFilters && (
        <div className="flex gap-2">
          {filterService && filterService !== "all" && (
            <Badge variant="secondary" className="gap-1">
              {getServiceName(services, filterService)}
              <X className="h-3 w-3 cursor-pointer" onClick={() => setFilterService("")} />
            </Badge>
          )}
          {filterStatus && filterStatus !== "all" && (
            <Badge variant="secondary" className="gap-1 capitalize">
              {filterStatus}
              <X className="h-3 w-3 cursor-pointer" onClick={() => setFilterStatus("")} />
            </Badge>
          )}
        </div>
      )}

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>No. Antrian</TableHead>
              <TableHead>Layanan</TableHead>
              <TableHead>Loket</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Waktu Daftar</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((q) => (
              <TableRow key={q.id}>
                <TableCell className="font-mono font-medium">{q.number}</TableCell>
                <TableCell>{getServiceName(services, q.serviceId)}</TableCell>
                <TableCell>{getCounterName(counters, q.counterId)}</TableCell>
                <TableCell>
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${statusColors[q.status]}`}>
                    {q.status}
                  </span>
                </TableCell>
                <TableCell className="text-muted-foreground text-sm">
                  {new Date(q.createdAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">Tidak ada data</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
