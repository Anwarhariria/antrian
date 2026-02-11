import { useState, useCallback, useEffect } from "react";
import api from "@/lib/api";
import {
  Service, Counter, QueueItem, InstitutionInfo,
} from "@/data/queue-data";

// Helper to map snake_case to camelCase
const mapQueue = (q: any): QueueItem => ({
  id: String(q.id),
  tenantId: q.tenant_id,
  number: q.number,
  serviceId: String(q.service_id),
  counterId: q.counter_id ? String(q.counter_id) : null,
  status: q.status,
  createdAt: q.created_at,
  calledAt: q.called_at,
});

const mapService = (s: any): Service => ({
  id: String(s.id),
  tenantId: s.tenant_id,
  name: s.name,
  prefix: s.prefix,
  digitCount: s.digit_count,
  isActive: s.is_active !== undefined ? Boolean(s.is_active) : true,
});

const mapCounter = (c: any): Counter => ({
  id: String(c.id),
  tenantId: c.tenant_id,
  name: c.name,
  serviceId: String(c.service_id),
  isActive: c.is_active !== undefined ? Boolean(c.is_active) : true,
  isOpen: c.is_open !== undefined ? Boolean(c.is_open) : true,
});

const mapInstitution = (t: any): InstitutionInfo => ({
  tenantId: String(t.id),
  name: t.name,
  address: t.address,
  phone: t.phone,
  logo: t.logo || "",
});

export function useQueueStore() {
  const [services, setServices] = useState<Service[]>([]);
  const [counters, setCounters] = useState<Counter[]>([]);
  const [queues, setQueues] = useState<QueueItem[]>([]);
  const [institutions, setInstitutions] = useState<InstitutionInfo[]>([]);

  // 1. Fetch Queues Only (for polling)
  const refreshQueues = useCallback(async () => {
    try {
      const queueRes = await api.get("/queues");
      const queueData = queueRes.data.data || queueRes.data;
      if (Array.isArray(queueData)) {
        setQueues(queueData.map(mapQueue));
      }
    } catch (e) {
      console.error("Failed to refresh queues", e);
    }
  }, []);

  // 2. Fetch All Data (Services, Counters, Queues)
  // Exposed as 'reloadData' so components/providers can call it on auth change
  const reloadData = useCallback(async () => {
    try {
      // Fetch services and counters in parallel
      // We handle them individually to avoid one failure blocking the other? 
      // For now, simpler to fetch all.

      const servicesPromise = api.get("/services").catch(e => {
        console.error("Failed to fetch services", e);
        return { data: [] };
      });

      const countersPromise = api.get("/counters").catch(e => {
        console.error("Failed to fetch counters", e);
        return { data: [] };
      });

      const [servicesRes, countersRes] = await Promise.all([servicesPromise, countersPromise]);

      const sData = servicesRes.data.data || servicesRes.data;
      if (Array.isArray(sData)) setServices(sData.map(mapService));

      const cData = countersRes.data.data || countersRes.data;
      if (Array.isArray(cData)) setCounters(cData.map(mapCounter));

      // Initial queue fetch
      await refreshQueues();

    } catch (e) {
      console.error("Failed to fetch initial data", e);
    }
  }, [refreshQueues]);

  // Initial load
  // Removed useEffect for auto-loading/polling. 
  // This logic is moved to QueueContext to handle role-based access control.


  // Methods
  const getInstitution = useCallback((tenantId: string) => {
    return institutions.find(i => i.tenantId === tenantId) || {
      tenantId,
      name: "Instansi Terpadu",
      address: "Jl. Layanan Publik No. 1",
      phone: "(021) 123-4567",
      logo: ""
    };
  }, [institutions]);

  const updateInstitution = useCallback((tenantId: string, data: Partial<InstitutionInfo>) => {
    console.log("Update institution not implemented yet");
  }, []);

  const addService = useCallback(async (service: Omit<Service, "id">) => { }, []);
  const updateService = useCallback((id: string, data: Partial<Service>) => { }, []);
  const deleteService = useCallback((id: string) => { }, []);
  const addCounter = useCallback((counter: Omit<Counter, "id">) => { }, []);
  const mapCounterToApi = (c: Partial<Counter>) => {
    const data: any = {};
    if (c.name !== undefined) data.name = c.name;
    if (c.serviceId !== undefined) data.service_id = c.serviceId;
    if (c.isActive !== undefined) data.is_active = c.isActive;
    if (c.isOpen !== undefined) data.is_open = c.isOpen;
    return data;
  };

  const updateCounter = useCallback(async (id: string, data: Partial<Counter>) => {
    try {
      const apiData = mapCounterToApi(data);
      const res = await api.put(`/counters/${id}`, apiData);

      // Update local state
      const updatedCounter = mapCounter(res.data);
      setCounters(prev => prev.map(c => c.id === id ? updatedCounter : c));

      return updatedCounter;
    } catch (e) {
      console.error("Failed to update counter", e);
    }
  }, []);
  const deleteCounter = useCallback((id: string) => { }, []);

  const addQueue = useCallback(async (serviceId: string, tenantId?: string) => {
    try {
      const payload: any = { service_id: serviceId };
      if (tenantId) payload.tenant_id = tenantId;

      const res = await api.post("/queues", payload);
      const newQueue = mapQueue(res.data);
      await refreshQueues();
      return newQueue;
    } catch (e) {
      console.error("Failed to add queue", e);
      return null; // Return null if failed
    }
  }, [refreshQueues]);

  const callNext = useCallback(async (counterId: string) => {
    try {
      const counter = counters.find(c => c.id === counterId);
      if (!counter) return null;

      // Step 1: Find and complete the currently called queue for this counter
      const currentCalledQueue = queues.find(
        q => q.counterId === counterId && q.status === 'called'
      );

      if (currentCalledQueue) {
        try {
          // Mark the current queue as completed
          await api.post(`/queues/${currentCalledQueue.id}/complete`);
          console.log(`Auto-completed queue ${currentCalledQueue.number}`);
        } catch (completeError) {
          console.error("Failed to auto-complete previous queue", completeError);
          // Continue anyway to call next queue
        }
      }

      // Step 2: Get the next waiting queue
      const nextRes = await api.get("/queues/next", {
        params: { service_id: counter.serviceId }
      });

      const nextQueueData = nextRes.data;
      if (!nextQueueData || !nextQueueData.id) {
        console.log("No waiting queue found");
        await refreshQueues(); // Refresh to show completed status
        return null;
      }

      // Step 3: Call the next queue
      await api.post(`/queues/${nextQueueData.id}/call`, { counter_id: counterId });
      await refreshQueues();
      return mapQueue(nextQueueData); // Return the called queue
    } catch (e: any) {
      if (e.response?.status === 404) {
        console.log("No queue to call");
      } else {
        console.error("Failed to call next", e);
      }
      return null;
    }
  }, [counters, queues, refreshQueues]);

  const skipQueue = useCallback(async (queueId: string) => {
    try {
      await api.post(`/queues/${queueId}/skip`);
      await refreshQueues();
    } catch (e) {
      console.error("Failed to skip queue", e);
    }
  }, [refreshQueues]);

  return {
    services, setServices, addService, updateService, deleteService,
    counters, setCounters, addCounter, updateCounter, deleteCounter,
    queues, setQueues, addQueue, callNext, skipQueue, refreshQueues,
    getInstitution, updateInstitution, reloadData
  };
}
