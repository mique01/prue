"use client";

import { formatDate } from "@/lib/utils";

interface Cliente {
  id: string;
  nombre: string;
  email: string;
  telefono?: string | null;
  comitente?: string | null;
  fechaAlta: Date;
}

export function ClientHeader({ cliente }: { cliente: Cliente }) {
  return (
    <div className="flex items-start justify-between">
      <div className="flex items-center gap-4">
        {/* Avatar */}
        <div className="w-12 h-12 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-amber-400 font-mono font-medium text-lg">
          {cliente.nombre.charAt(0).toUpperCase()}
        </div>
        <div>
          <h1 className="text-xl font-semibold tracking-tight">{cliente.nombre}</h1>
          <div className="flex items-center gap-3 mt-0.5">
            {cliente.comitente && (
              <span className="ticker text-amber-400/80 text-xs">
                #{cliente.comitente}
              </span>
            )}
            <span className="text-zinc-500 text-xs">{cliente.email}</span>
            {cliente.telefono && (
              <span className="text-zinc-500 text-xs">{cliente.telefono}</span>
            )}
          </div>
          <p className="text-zinc-600 text-xs mt-0.5">
            Alta: {formatDate(cliente.fechaAlta)}
          </p>
        </div>
      </div>
    </div>
  );
}
