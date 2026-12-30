'use client';
import { createContext, useContext } from 'react';

// When an admin opens a client's website editor, this context holds that client's id.
// Forms read it to inject _clientId into API calls, letting API routes serve admin overrides.
const AdminClientContext = createContext<string | null>(null);

export function AdminClientProvider({ value, children }: { value: string | null; children: React.ReactNode }) {
  return <AdminClientContext.Provider value={value}>{children}</AdminClientContext.Provider>;
}

export function useAdminClientId() { return useContext(AdminClientContext); }
