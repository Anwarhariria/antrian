import { useState, useEffect } from "react";
import api from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Phone, Users, CheckCircle, Clock, Building2, Loader, AlertCircle, RefreshCw } from "lucide-react";

interface Counter {
  id: string;
  name: string;
  service_id: string;
  is_open?: boolean;
}

interface Service {
  id: string;
  name: string;
}

interface Queue {
  id: string;
  queue_number: string;
  status: string;
  service_id: string;
  counter_id?: string;
  created_at: string;
}

export default function LoketPanggilan() {
  const [counters, setCounters] = useState<Counter[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [queues, setQueues] = useState<Queue[]>([]);
  const [selectedCounter, setSelectedCounter] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [calling, setCalling] = useState(false);

  const counter = counters.find((c) => c.id === selectedCounter);
  const currentCalled = queues.find(
    (q) => q.counterId === selectedCounter && q.status === "dipanggil"
  );
  const waitingQueues = counter
    ? queues.filter((q) => q.serviceId === counter.serviceId && q.status === "menunggu")
    : [];

  const todayTotal = queues.length;
  const todayDone = queues.filter((q) => q.status === "selesai").length;
  const todayWaiting = queues.filter((q) => q.status === "menunggu").length;
  const todayCalled = queues.filter((q) => q.status === "dipanggil").length;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between border-b pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Loket Panggilan</h1>
          <p className="text-muted-foreground mt-1">Kelola pemanggilan antrian loket Anda</p>
        </div>
        <Badge variant="outline" className="gap-2 py-1.5 px-3 text-emerald-600 border-emerald-200 bg-emerald-50 dark:bg-emerald-950/30 dark:border-emerald-900">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
          Live System
        </Badge>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Column: Controls & Status */}
        <div className="lg:col-span-2 space-y-8">

          {/* Active Call Card */}
          <Card className="border-0 shadow-lg bg-gradient-to-br from-primary to-primary/90 text-primary-foreground overflow-hidden relative">
            <div className="absolute top-0 right-0 p-32 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
            <CardHeader className="pb-2">
              <CardTitle className="text-primary-foreground/80 flex items-center gap-2 text-sm font-medium uppercase tracking-wider">
                <Phone className="h-4 w-4" /> Panggilan Aktif
              </CardTitle>
            </CardHeader>
            <CardContent>
              {currentCalled ? (
                <div className="text-center py-8 relative z-10">
                  <p className="text-8xl font-bold tracking-tighter tabular-nums drop-shadow-md">{currentCalled.number}</p>
                  <div className="mt-4 flex items-center justify-center gap-2 text-primary-foreground/90 font-medium text-lg">
                    <span className="bg-white/20 px-3 py-1 rounded-full">{counter?.name}</span>
                    <span>•</span>
                    <span>{getServiceName(services, currentCalled.serviceId)}</span>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-primary-foreground/40">
                  <Users className="h-16 w-16 mx-auto mb-4 opacity-50" />
                  <p className="text-xl font-medium">Menunggu Antrian...</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Counter Selection */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Building2 className="h-5 w-5 text-muted-foreground" /> Pilih Loket
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {counters.map((c) => (
                <div
                  key={c.id}
                  className={cn(
                    "cursor-pointer transition-all duration-200 rounded-xl border p-4 hover:shadow-md hover:border-primary/50 bg-card",
                    selectedCounter === c.id ? "ring-2 ring-primary border-transparent bg-primary/5" : "border-border"
                  )}
                  onClick={() => setSelectedCounter(c.id)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className={`h-2 w-2 rounded-full ${c.isOpen ? "bg-emerald-500" : "bg-slate-300"}`} />
                  </div>
                  <p className="font-bold text-sm">{c.name}</p>
                  <p className="text-[10px] text-muted-foreground line-clamp-1 mt-1">{getServiceName(services, c.serviceId)}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Waiting List */}
          <Card className="border-border/50 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Antrian Menunggu</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                {waitingQueues.length > 0 ? (
                  waitingQueues.slice(0, 5).map((q, i) => (
                    <div key={q.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-colors border border-transparent hover:border-border/50">
                      <div className="flex items-center gap-4">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">{i + 1}</span>
                        <span className="font-mono font-bold text-lg">{q.number}</span>
                      </div>
                      <Badge variant="secondary" className="font-normal">Menunggu</Badge>
                    </div>
                  ))
                ) : (
                  <div className="py-8 text-center text-muted-foreground border-2 border-dashed rounded-lg">
                    Tidak ada antrian menunggu
                  </div>
                )}
              </div>
              {waitingQueues.length > 5 && (
                <div className="text-center pt-4">
                  <Button variant="ghost" size="sm" className="text-xs">Lihat semua ({waitingQueues.length})</Button>
                </div>
              )}
            </CardContent>
          </Card>

        </div>

        {/* Right Column: Actions & Stats */}
        <div className="space-y-6">
          {/* Actions */}
          <Card className="border-l-4 border-l-primary shadow-md">
            <CardHeader>
              <CardTitle>Kontrol Loket</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {counter ? (
                <>
                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <span className="text-sm font-medium">Status</span>
                    <Badge variant={counter.isOpen ? "default" : "secondary"} className={counter.isOpen ? "bg-emerald-500 hover:bg-emerald-600" : ""}>
                      {counter.isOpen ? "Online" : "Offline"}
                    </Badge>
                  </div>

                  <Button
                    className="w-full h-12 text-md shadow-sm"
                    size="lg"
                    disabled={!counter?.isOpen || waitingQueues.length === 0}
                    onClick={() => counter && callNext(counter.id)}
                  >
                    <Phone className="mr-2 h-4 w-4" /> Panggil Berikutnya
                  </Button>

                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <Button variant="outline" size="sm" onClick={() => updateCounter(counter.id, { isOpen: !counter.isOpen })}>
                      {counter.isOpen ? "Tutup Loket" : "Buka Loket"}
                    </Button>
                    <Button variant="outline" size="sm" disabled>Recall</Button>
                  </div>
                </>
              ) : (
                <p className="text-sm text-center text-muted-foreground py-4">Silakan pilih loket untuk melihat kontrol.</p>
              )}
            </CardContent>
          </Card>

          {/* Stats */}
          <div className="grid gap-4">
            {[
              { label: "Total Hari Ini", value: todayTotal, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
              { label: "Selesai", value: todayDone, icon: CheckCircle, color: "text-emerald-600", bg: "bg-emerald-50" },
              { label: "Menunggu", value: todayWaiting, icon: Clock, color: "text-amber-600", bg: "bg-amber-50" },
            ].map((stat) => (
              <div key={stat.label} className="bg-card p-4 rounded-xl border shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-medium">{stat.label}</p>
                  <p className="text-2xl font-bold mt-1">{stat.value}</p>
                </div>
                <div className={`h-10 w-10 ${stat.bg} ${stat.color} rounded-full flex items-center justify-center`}>
                  <stat.icon className="h-5 w-5" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
