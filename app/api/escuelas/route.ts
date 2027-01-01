import { findLocalSchool } from "../../escuelas-local";

type Escuela = {
  cct: string;
  nombre: string;
  municipio: string | null;
  estado: string | null;
  tipo: string | null;
};

export async function GET(request: Request) {
  const cct = new URL(request.url).searchParams.get("cct")?.trim().toUpperCase() ?? "";
  if (!/^[A-Z0-9]{10}$/.test(cct)) {
    return Response.json({ error: "La CCT debe tener 10 caracteres alfanuméricos." }, { status: 400 });
  }
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    return Response.json({ error: "Falta configurar la conexión a Supabase." }, { status: 503 });
  }
  const endpoint = new URL("/rest/v1/escuelas", url);
  endpoint.searchParams.set("select", "cct,nombre,municipio,estado,tipo");
  endpoint.searchParams.set("cct", `eq.${cct}`);
  try {
    const response = await fetch(endpoint, {
      headers: { apikey: key, "Accept-Profile": "educacion" },
      cache: "no-store",
    });
    if (!response.ok) {
      const detail = await response.json().catch(() => null);
      if (detail?.code === "PGRST106") {
        const escuela = await findLocalSchool(cct);
        if (escuela) return Response.json({ escuela, origen: "catalogo_local" });
        return Response.json({ error: "No encontramos esa CCT en el catálogo local de respaldo." }, { status: 404 });
      }
      return Response.json({ error: "Supabase no pudo consultar el catálogo. Revisa la disponibilidad del esquema educacion." }, { status: 502 });
    }
    const rows: Escuela[] = await response.json();
    if (!rows.length) return Response.json({ error: "No encontramos esa CCT en el catálogo." }, { status: 404 });
    return Response.json({ escuela: rows[0] });
  } catch {
    return Response.json({ error: "No se pudo conectar con Supabase. Intenta de nuevo." }, { status: 502 });
  }
}
