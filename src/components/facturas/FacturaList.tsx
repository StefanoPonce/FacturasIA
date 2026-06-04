"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { formatCurrencyHNL, formatDateES } from "@/lib/format";

type Categoria = { id_categoria_gasto: string; nombre: string };

type Factura = {
  id_factura: string;
  fecha: string;
  proveedor: string;
  monto: string | number;
  imagen: string | null;
  id_empresa: string | null;
  es_ingreso: boolean;
  categoriaGasto: { nombre: string };
  tipoDocumento: { nombre: string } | null;
};

type FacturaListProps = {
  categorias: Categoria[];
};

const MESES = [
  { value: "1",  label: "Enero"      },
  { value: "2",  label: "Febrero"    },
  { value: "3",  label: "Marzo"      },
  { value: "4",  label: "Abril"      },
  { value: "5",  label: "Mayo"       },
  { value: "6",  label: "Junio"      },
  { value: "7",  label: "Julio"      },
  { value: "8",  label: "Agosto"     },
  { value: "9",  label: "Septiembre" },
  { value: "10", label: "Octubre"    },
  { value: "11", label: "Noviembre"  },
  { value: "12", label: "Diciembre"  },
];

const selectStyle: React.CSSProperties = {
  background: "#F5F4FB",
  border: "1px solid #E4E2F0",
  color: "#2D2B3D",
  padding: "8px 30px 8px 12px",
  borderRadius: 10,
  fontSize: 13,
  fontFamily: "'DM Sans', sans-serif",
  outline: "none",
  cursor: "pointer",
  appearance: "none",
  WebkitAppearance: "none",
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238884A8' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 10px center",
};

export function FacturaList({ categorias }: FacturaListProps) {
  const now = new Date();
  const [mes, setMes]             = useState(String(now.getMonth() + 1));
  const [anio, setAnio]           = useState(String(now.getFullYear()));
  const [categoria, setCategoria] = useState("");
  const [q, setQ]                 = useState("");
  const [facturas, setFacturas]   = useState<Factura[]>([]);
  const [loading, setLoading]     = useState(true);

  const loadFacturas = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ mes, anio });
    if (categoria) params.set("categoria", categoria);
    if (q.trim())  params.set("q", q.trim());
    const res  = await fetch(`/api/facturas?${params}`);
    const data = await res.json();
    setFacturas(res.ok ? data : []);
    setLoading(false);
  }, [mes, anio, categoria, q]);

  useEffect(() => {
    const t = setTimeout(() => { void loadFacturas(); }, q ? 300 : 0);
    return () => clearTimeout(t);
  }, [loadFacturas, q]);

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif" }}>

      {/* Filters */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
        <select value={mes}  onChange={(e) => setMes(e.target.value)}  style={selectStyle}>
          {MESES.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
        </select>

        <select value={anio} onChange={(e) => setAnio(e.target.value)} style={selectStyle}>
          {[now.getFullYear(), now.getFullYear() - 1].map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>

        <select value={categoria} onChange={(e) => setCategoria(e.target.value)} style={{ ...selectStyle, minWidth: 160 }}>
          <option value="">Todas las categorías</option>
          {categorias.map((c) => (
            <option key={c.id_categoria_gasto} value={c.id_categoria_gasto}>{c.nombre}</option>
          ))}
        </select>

        {/* Search */}
        <div style={{
          display: "flex", alignItems: "center", gap: 8,
          background: "#F5F4FB", border: "1px solid #E4E2F0",
          borderRadius: 10, padding: "8px 12px", flex: 1, minWidth: 200,
        }}>
          <span style={{ color: "#8884A8", fontSize: 15, lineHeight: 1 }}>⌕</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar proveedor, empresa..."
            style={{
              width: "100%", background: "transparent", border: "none",
              outline: "none", fontSize: 13, color: "#2D2B3D",
              fontFamily: "'DM Sans', sans-serif",
            }}
          />
        </div>
      </div>

      {/* List */}
      {loading ? (
        <p style={{ fontSize: 13, color: "#8884A8", padding: "2rem 0", textAlign: "center" }}>
          Cargando facturas...
        </p>

      ) : facturas.length === 0 ? (
        <div style={{ border: "1px dashed #D4D0F0", borderRadius: 14, padding: "2.5rem 1rem", textAlign: "center", background: "#FAFAFE" }}>
          <p style={{ fontSize: 13, fontWeight: 500, color: "#2D2B3D" }}>No hay facturas en este periodo</p>
          <p style={{ fontSize: 13, color: "#8884A8", marginTop: 4 }}>Registra una nueva o cambia los filtros.</p>
          <Link href="/dashboard/facturas/nueva" style={{
            display: "inline-flex", marginTop: 16, background: "#6B5CE7",
            color: "#fff", padding: "9px 18px", borderRadius: 8,
            fontSize: 13, textDecoration: "none", fontWeight: 500,
          }}>
            + Registrar factura
          </Link>
        </div>

      ) : (
        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {facturas.map((f) => (
            <li key={f.id_factura} style={{ borderBottom: "1px solid #F3F1FB" }}>
              <Link href={`/dashboard/facturas/${f.id_factura}`} style={{ textDecoration: "none" }}>
                <div
                  style={{ display: "flex", alignItems: "center", gap: 12, padding: "13px 8px", borderRadius: 10, transition: "background .15s", cursor: "pointer" }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.background = "#F5F4FB"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.background = "transparent"; }}
                >
                  {/* Avatar */}
                  <div style={{
                    height: 42, width: 42, borderRadius: 10, flexShrink: 0,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 13, fontWeight: 700,
                    background: f.es_ingreso ? "rgba(18,169,123,.12)" : "rgba(224,68,90,.12)",
                    color:      f.es_ingreso ? "#12A97B"               : "#E0445A",
                  }}>
                    {f.es_ingreso ? "I" : "G"}
                  </div>

                  {/* Info */}
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <p style={{ fontWeight: 500, fontSize: 14, color: "#1A1830", margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {f.proveedor}
                    </p>
                    <p style={{ fontSize: 12, color: "#8884A8", margin: "2px 0 0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {formatDateES(f.fecha)} · {f.categoriaGasto.nombre}
                      {f.tipoDocumento ? ` · ${f.tipoDocumento.nombre}` : ""}
                    </p>
                  </div>

                  {/* Monto */}
                  <p style={{ fontSize: 13, fontWeight: 700, flexShrink: 0, margin: 0, color: f.es_ingreso ? "#12A97B" : "#E0445A" }}>
                    {formatCurrencyHNL(Number(f.monto))}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}