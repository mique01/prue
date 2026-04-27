"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function NuevoClientePage() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    nombre: "",
    email: "",
    telefono: "",
    comitente: "",
    fechaAlta: new Date().toISOString().split("T")[0],
  });

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      try {
        const res = await fetch("/api/clientes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });

        if (!res.ok) {
          const data = await res.json();
          setError(
            Array.isArray(data.error)
              ? data.error.map((e: { message: string }) => e.message).join(", ")
              : data.error
          );
          return;
        }

        const cliente = await res.json();
        router.push(`/clientes/${cliente.id}`);
      } catch {
        setError("Error de conexión");
      }
    });
  }

  return (
    <div className="p-6 max-w-lg">
      <div className="flex items-center gap-2 text-xs text-zinc-500 mb-6">
        <Link href="/" className="hover:text-zinc-300">Dashboard</Link>
        <span>›</span>
        <span className="text-zinc-300">Nuevo cliente</span>
      </div>

      <h1 className="text-xl font-semibold mb-6">Nuevo cliente</h1>

      <div className="card p-5 space-y-4">
        <Field label="Nombre completo">
          <Input name="nombre" value={form.nombre} onChange={handleChange} placeholder="Juan Pérez" required />
        </Field>
        <Field label="Email">
          <Input name="email" type="email" value={form.email} onChange={handleChange} placeholder="juan@ejemplo.com" required />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Teléfono (opcional)">
            <Input name="telefono" value={form.telefono} onChange={handleChange} placeholder="+54 11..." />
          </Field>
          <Field label="Comitente (opcional)">
            <Input name="comitente" value={form.comitente} onChange={handleChange} placeholder="12345" />
          </Field>
        </div>
        <Field label="Fecha de alta">
          <Input name="fechaAlta" type="date" value={form.fechaAlta} onChange={handleChange} />
        </Field>

        {error && <p className="text-red-400 text-xs mono">{error}</p>}

        <div className="flex gap-2 pt-2">
          <Link
            href="/"
            className="flex-1 py-2 text-center border border-zinc-700 text-zinc-400 hover:text-zinc-200 text-xs rounded transition-colors"
          >
            Cancelar
          </Link>
          <button
            onClick={handleSubmit}
            disabled={pending}
            className="flex-1 py-2 bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-black text-xs font-medium rounded transition-colors"
          >
            {pending ? "Creando..." : "Crear cliente"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <label className="stat-label block">{label}</label>
      {children}
    </div>
  );
}

function Input({
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full bg-zinc-900 border border-zinc-800 focus:border-amber-400 rounded px-3 py-2 text-sm font-mono text-zinc-100 outline-none transition-colors ${className}`}
    />
  );
}
