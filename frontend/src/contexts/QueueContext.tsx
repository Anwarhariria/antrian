import React, { createContext, useContext, useEffect } from "react";
import { useQueueStore } from "@/hooks/use-queue-store";
import { useAuth } from "@/contexts/AuthContext";

type QueueContextType = ReturnType<typeof useQueueStore>;

const QueueContext = createContext<QueueContextType | null>(null);

export function QueueProvider({ children }: { children: React.ReactNode }) {
  const store = useQueueStore();
  const { user } = useAuth();

  useEffect(() => {
    // Only load queue data for admin and operator, not for super_admin
    if (user && user.role !== 'super_admin') {
      store.reloadData();

      // Poll queues every 3s
      const interval = setInterval(store.refreshQueues, 3000);
      return () => clearInterval(interval);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  return <QueueContext.Provider value={store}>{children}</QueueContext.Provider>;
}

export function useQueue() {
  const ctx = useContext(QueueContext);
  if (!ctx) throw new Error("useQueue must be used within QueueProvider");
  return ctx;
}
