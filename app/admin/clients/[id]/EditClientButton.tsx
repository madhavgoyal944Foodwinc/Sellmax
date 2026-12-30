'use client';
import { useState } from 'react';
import { Pencil } from 'lucide-react';
import EditClientModal from './EditClientModal';

type Client = {
  id:             string;
  businessName:   string;
  phone:          string | null;
  city:           string | null;
  state:          string | null;
  description:    string | null;
  usp:            string | null;
  targetAudience: string | null;
};

export default function EditClientButton({ client }: { client: Client }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="btn-ghost text-sm gap-2">
        <Pencil size={14} /> Edit Client
      </button>
      {open && <EditClientModal client={client} onClose={() => setOpen(false)} />}
    </>
  );
}
