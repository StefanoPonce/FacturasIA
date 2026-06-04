"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { FacturaList } from "@/components/facturas/FacturaList";
import { formatCurrencyHNL } from "@/lib/format";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { useRouter } from "next/navigation";

type Categoria = { id_categoria_gasto: string; nombre: string; description?: string | null };

type Factura = {
  monto: string | number;
  id_tipo_gasto: string;
  es_ingreso: boolean;
  categoriaGasto: { nombre: string };
};

type DashboardContentProps = {
  email: string;
  categorias: Categoria[];
};

export function DashboardContent({ email, categorias }: DashboardContentProps) {
  const router = useRouter();
  const [facturas, setFacturas] = useState<Factura[]>([]);

  const loadStats = useCallback(async () => {
    const d = new Date();
    const params = new URLSearchParams({
      mes: String(d.getMonth() + 1),
      anio: String(d.getFullYear()),
    });
    const res = await fetch(`/api/facturas?${params}`);
    const data = await res.json();
    setFacturas(res.ok ? data : []);
  }, []);

  useEffect(() => { void loadStats(); }, [loadStats]);

  const totalIngresos = facturas.filter((f) => f.es_ingreso).reduce((s, f) => s + Number(f.monto), 0);
  const totalGastos   = facturas.filter((f) => !f.es_ingreso).reduce((s, f) => s + Number(f.monto), 0);
  const balanceNeto   = totalIngresos - totalGastos;
  const count         = facturas.length;

  const gastosPorCategoria = facturas
    .filter((f) => !f.es_ingreso)
    .reduce<Record<string, number>>((acc, f) => {
      const name = f.categoriaGasto.nombre;
      acc[name] = (acc[name] ?? 0) + Number(f.monto);
      return acc;
    }, {});

  const categoriasOrdenadas = Object.entries(gastosPorCategoria).sort((a, b) => b[1] - a[1]);
  const maxGasto = categoriasOrdenadas[0]?.[1] ?? 1;

  async function handleLogout() {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600&family=DM+Sans:wght@300;400;500&display=swap');
        .db-shell { font-family: 'DM Sans', sans-serif; }
        .db-metrics { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
        @media (max-width: 768px) { .db-metrics { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 480px) { .db-metrics { grid-template-columns: 1fr; } }
        .db-grid { display: grid; grid-template-columns: 1fr 320px; gap: 1.5rem; }
        @media (max-width: 900px) { .db-grid { grid-template-columns: 1fr; } }
        .db-metric-card { background: #fff; border: 1px solid #E4E2F0; border-radius: 14px; padding: 1.4rem 1.25rem; display: flex; flex-direction: column; gap: 6px; transition: box-shadow .2s; }
        .db-metric-card:hover { box-shadow: 0 4px 20px rgba(107,92,231,.10); }
        .db-ghost-btn { background: #fff; border: 1px solid #E4E2F0; color: #2D2B3D; padding: 9px 20px; border-radius: 10px; font-size: 13px; font-family: 'DM Sans', sans-serif; cursor: pointer; transition: all .2s; white-space: nowrap; }
        .db-ghost-btn:hover { border-color: #6B5CE7; color: #6B5CE7; }
        .db-panel { background: #fff; border: 1px solid #E4E2F0; border-radius: 16px; overflow: hidden; }
        .db-panel-header { padding: 1.25rem 1.5rem; border-bottom: 1px solid #F3F1FB; }
      `}</style>

      <div className="db-shell" style={{ minHeight: "100vh", background: "#F5F4FB", color: "#2D2B3D" }}>

        {/* Header */}
        <header style={{
          position: "sticky", top: 0, zIndex: 10,
          background: "rgba(255,255,255,0.92)",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          borderBottom: "1px solid #E4E2F0",
        }}>
          <div style={{ maxWidth: 1040, margin: "0 auto", padding: "1.1rem 1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem" }}>
            <div>
              <span style={{ fontSize: 10, letterSpacing: ".18em", color: "#6B5CE7", fontWeight: 600, textTransform: "uppercase" }}>
                FacturasIA
              </span>
              <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.8rem", fontWeight: 500, color: "#1A1830", margin: "2px 0 0", lineHeight: 1.1 }}>
                Panel de Control
              </h1>
              <p style={{ fontSize: 13, color: "#8884A8", margin: "2px 0 0" }}>
                Bienvenido,{" "}
                <span style={{ color: "#2D2B3D", fontWeight: 500 }}>{email}</span>
              </p>
            </div>

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" }}>
              <Link href="/dashboard/facturas/nueva" style={{ textDecoration: "none" }}>
                <button style={{
                  background: "#6B5CE7", border: "1px solid #6B5CE7", color: "#fff",
                  padding: "9px 20px", borderRadius: 10, fontSize: 13,
                  fontFamily: "'DM Sans', sans-serif", cursor: "pointer", fontWeight: 500,
                }}>
                  + Nueva factura
                </button>
              </Link>
              <Link href="/dashboard/reportes" style={{ textDecoration: "none" }}>
                <button className="db-ghost-btn">Reportes</button>
              </Link>
              <button type="button" onClick={handleLogout} className="db-ghost-btn">
                Cerrar sesión
              </button>
            </div>
          </div>
        </header>

        {/* Main */}
        <main style={{ maxWidth: 1040, margin: "0 auto", padding: "2rem 1.5rem" }}>

          {/* Metrics */}
          <div className="db-metrics" style={{ marginBottom: "2rem" }}>
            <MetricCard label="Balance Neto"  value={formatCurrencyHNL(balanceNeto)}   sub="Ingresos − Gastos" color={balanceNeto >= 0 ? "#12A97B" : "#E0445A"} />
            <MetricCard label="Ingresos"      value={formatCurrencyHNL(totalIngresos)} sub="Mes actual"        color="#12A97B" />
            <MetricCard label="Gastos"        value={formatCurrencyHNL(totalGastos)}   sub="Mes actual"        color="#E0445A" />
            <MetricCard label="Movimientos"   value={String(count)}                    sub="Este mes"          color="#6B5CE7" />
          </div>

          {/* Two-column grid */}
          <div className="db-grid">

            {/* Historial */}
            <div className="db-panel">
              <div className="db-panel-header">
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.1rem", fontWeight: 500, color: "#1A1830", margin: 0 }}>
                  Historial de Facturas
                </h2>
                <p style={{ fontSize: 12, color: "#8884A8", margin: "2px 0 0" }}>Listado y gestión de movimientos</p>
              </div>
              <div style={{ padding: "1.25rem 1.5rem" }}>
                <FacturaList categorias={categorias} />
              </div>
            </div>

            {/* Distribución */}
            <div className="db-panel">
              <div className="db-panel-header">
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.1rem", fontWeight: 500, color: "#1A1830", margin: 0 }}>
                  Distribución
                </h2>
                <p style={{ fontSize: 12, color: "#8884A8", margin: "2px 0 0" }}>Por categoría — mes actual</p>
              </div>
              <div style={{ padding: "1.25rem 1.5rem" }}>
                {categoriasOrdenadas.length === 0 ? (
                  <p style={{ fontSize: 13, color: "#8884A8" }}>Sin gastos registrados este mes.</p>
                ) : (
                  <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                    {categoriasOrdenadas.map(([nombre, total]) => (
                      <li key={nombre} style={{ marginBottom: "1.1rem" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                          <span style={{ fontSize: 13, color: "#2D2B3D" }}>{nombre}</span>
                          <span style={{ fontSize: 13, color: "#6B5CE7", fontWeight: 500 }}>
                            {formatCurrencyHNL(total)}
                          </span>
                        </div>
                        <div style={{ height: 4, background: "#F0EEF8", borderRadius: 4, overflow: "hidden" }}>
                          <div style={{
                            height: "100%",
                            width: `${Math.round((total / maxGasto) * 100)}%`,
                            background: "linear-gradient(90deg, #6B5CE7, #A78BFA)",
                            borderRadius: 4,
                          }} />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Resumen */}
                <div style={{ marginTop: "1.75rem", paddingTop: "1.25rem", borderTop: "1px solid #F0EEF8", display: "flex", flexDirection: "column", gap: 10 }}>
                  <span style={{ fontSize: 10, letterSpacing: ".12em", textTransform: "uppercase", color: "#8884A8", fontWeight: 600 }}>Resumen</span>
                  <SummaryRow label="Total ingresos" value={formatCurrencyHNL(totalIngresos)} dot="#12A97B" valueColor="#12A97B" />
                  <SummaryRow label="Total gastos"   value={formatCurrencyHNL(totalGastos)}   dot="#E0445A" valueColor="#E0445A" />
                  <div style={{ height: 1, background: "#F0EEF8" }} />
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 13, color: "#2D2B3D", fontWeight: 500 }}>Balance</span>
                    <span style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.1rem", color: balanceNeto >= 0 ? "#12A97B" : "#E0445A" }}>
                      {formatCurrencyHNL(balanceNeto)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </main>
      </div>
    </>
  );
}

function MetricCard({ label, value, sub, color }: { label: string; value: string; sub: string; color: string }) {
  return (
    <div className="db-metric-card">
      <span style={{ fontSize: 10, letterSpacing: ".15em", color: "#8884A8", textTransform: "uppercase", fontWeight: 600 }}>{label}</span>
      <span style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.65rem", fontWeight: 500, color, lineHeight: 1 }}>{value}</span>
      <span style={{ fontSize: 12, color: "#8884A8" }}>{sub}</span>
    </div>
  );
}

function SummaryRow({ label, value, dot, valueColor }: { label: string; value: string; dot: string; valueColor: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <span style={{ fontSize: 13, color: "#8884A8", display: "flex", alignItems: "center", gap: 6 }}>
        <span style={{ width: 6, height: 6, borderRadius: "50%", background: dot, display: "inline-block", flexShrink: 0 }} />
        {label}
      </span>
      <span style={{ fontSize: 13, color: valueColor, fontWeight: 500 }}>{value}</span>
    </div>
  );
}