"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

interface Props {
  clienteId: string;
}

const TIPOS = ["COMPRA", "VENTA", "SUSCRIPCION", "RESCATE"] as const;
const TIPOS_ACTIVO = ["CEDEAR", "BONO", "ON", "LETRA", "FCI", "EFECTIVO"] as const;

export function NewOperationModal({ clienteId }: Props) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const [form, setForm] = useState({
    tipo: "COMPRA",
    activo: "",
    tipoActivo: "CEDEAR",
    cantidad: "",
    precio: "",
    fecha: new Date().toISOString().split("T")[0],
    notas: "",
  });

  const [error, setError] = useState<string | null>(null);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit() {
    setError(null);

    if (!form.activo || !form.cantidad || !form.precio) {
      setError("Completa activo, cantidad y precio");
      return;
    }

    const payload = {
      clienteId,
      tipo: form.tipo,
      activo: form.activo.toUpperCase(),
      tipoActivo: form.tipoActivo,
      cantidad: parseFloat(form.cantidad),
      precio: parseFloat(form.precio),
      fecha: form.fecha,
      notas: form.notas || undefined,
    };

    startTransition(async () => {
      try {
        const res = await fetch("/api/operaciones", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (!res.ok) {
          const data = await res.json();
          setError(data.error ?? "Error al guardar");
          return;
        }

        setOpen(false);
        setForm({
          tipo: "COMPRA",
          activo: "",
          tipoActivo: "CEDEAR",
          cantidad: "",
          precio: "",
          fecha: new Date().toISOString().split("T")[0],
          notas: "",
        });
        router.refresh();
      } catch {
        setError("Error de conexión");
      }
    });
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 text-black text-xs font-medium rounded transition-colors"
      >
        + Operación
      </button>

      {open && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50"
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <div className="bg-[#111] border border-zinc-800 rounded-lg w-full max-w-md p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-medium text-sm tracking-wide">Nueva operación</h2>
              <button
                onClick={() => setOpen(false)}
                className="text-zinc-500 hover:text-zinc-300 text-lg leading-none"
              >
                ×
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Tipo">
                <select
                  name="tipo"
                  value={form.tipo}
                  onChange={handleChange}
                  className="input-field"
                >
                  {TIPOS.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </Field>

              <Field label="Categoría">
                <select
                  name="tipoActivo"
                  value={form.tipoActivo}
                  onChange={handleChange}
                  className="input-field"
                >
                  {TIPOS_ACTIVO.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </Field>

              <Field label="Activo (símbolo)" className="col-span-2">
                <input
                  name="activo"
                  value={form.activo}
                  onChange={handleChange}
                  placeholder="AL30, GGAL, etc."
                  className="input-field uppercase"
                />
              </Field>

              <Field label="Cantidad">
                <input
                  name="cantidad"
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.cantidad}
                  onChange={handleChange}
                  placeholder="0"
                  className="input-field"
                />
              </Field>

              <Field label="Precio unitario">
                <input
                  name="precio"
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.precio}
                  onChange={handleChange}
                  placeholder="0.00"
                  className="input-field"
                />
              </Field>

              <Field label="Fecha" className="col-span-2">
                <input
                  name="fecha"
                  type="date"
                  value={form.fecha}
                  onChange={handleChange}
                  className="input-field"
                />
              </Field>

              <Field label="Notas (opcional)" className="col-span-2">
                <input
                  name="notas"
                  value={form.notas}
                  onChange={handleChange}
                  placeholder="Observaciones..."
                  className="input-field"
                />
              </Field>
            </div>

            {/* Monto preview */}
            {form.cantidad && form.precio && (
              <div className="bg-zinc-900 rounded px-3 py-2 text-xs mono text-zinc-400 flex justify-between">
                <span>Monto total</span>
                <span className="text-zinc-100">
                  {(parseFloat(form.cantidad) * parseFloat(form.precio)).toLocaleString(
                    "es-AR",
                    { style: "currency", currency: "ARS", maximumFractionDigits: 0 }
                  )}
                </span>
              </div>
            )}

            {error && (
              <p className="text-red-400 text-xs mono">{error}</p>
            )}

            <div className="flex gap-2 pt-1">
              <button
                onClick={() => setOpen(false)}
                className="flex-1 py-2 border border-zinc-700 text-zinc-400 hover:text-zinc-200 text-xs rounded transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleSubmit}
                disabled={pending}
                className="flex-1 py-2 bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-black text-xs font-medium rounded transition-colors"
              >
                {pending ? "Guardando..." : "Registrar"}
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .input-field {
          width: 100%;
          background: #0a0a0a;
          border: 1px solid #2a2a2a;
          border-radius: 4px;
          padding: 6px 10px;
          font-size: 12px;
          font-family: var(--font-mono);
          color: #e4e4e7;
          outline: none;
          transition: border-color 0.15s;
        }
        .input-field:focus {
          border-color: #f59e0b;
        }
        .input-field option {
          background: #111;
        }
      `}</style>
    </>
  );
}

function Field({
  label,
  children,
  className = "",
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`space-y-1 ${className}`}>
      <label className="stat-label block">{label}</label>
      {children}
    </div>
  );
}
