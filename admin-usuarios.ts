// Supabase Edge Function "admin-usuarios": solo un administrador activo puede usarla.
//   crear { nombre, correo, rol, activo, negocios[], aprueba[] }
//   editar { id, nombre, rol, activo, negocios[], aprueba[] }
//   restablecer { id }
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.6";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });

function temporal(): string {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  return Array.from(crypto.getRandomValues(new Uint8Array(14)), (b) => abc[b % abc.length]).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const comoUsuario = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    });
    const { data: { user } } = await comoUsuario.auth.getUser();
    if (!user) return json({ error: "No has iniciado sesión." }, 401);

    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const { data: yo } = await admin.from("perfiles").select("rol, activo").eq("id", user.id).single();
    if (!yo || yo.rol !== "admin" || !yo.activo) return json({ error: "Solo el administrador gestiona usuarios." }, 403);

    const c = await req.json();

    const guardarAccesos = async (id: string) => {
      const negocios: string[] = c.negocios ?? [];
      const aprueba: string[] = c.aprueba ?? [];
      const { error: e1 } = await admin.from("accesos").delete().eq("usuario_id", id);
      if (e1) throw e1;
      if (negocios.length) {
        const { error: e2 } = await admin.from("accesos").insert(
          negocios.map((n) => ({ usuario_id: id, negocio_id: n, aprueba: aprueba.includes(n) })));
        if (e2) throw e2;
      }
    };

    if (c.accion === "restablecer") {
      const password = temporal();
      const { error } = await admin.auth.admin.updateUserById(String(c.id), { password });
      if (error) return json({ error: error.message }, 400);
      await admin.from("perfiles").update({ debe_cambiar_password: true }).eq("id", c.id);
      return json({ password_temporal: password });
    }

    const nombre = String(c.nombre ?? "").trim();
    if (!nombre || !["admin", "edicion", "consulta"].includes(c.rol)) return json({ error: "Revisa nombre y rol." }, 400);
    const datos = { nombre, rol: c.rol, activo: !!c.activo };

    if (c.accion === "crear") {
      const correo = String(c.correo ?? "").trim().toLowerCase();
      const password = temporal();
      const { data, error } = await admin.auth.admin.createUser({ email: correo, password, email_confirm: true });
      if (error || !data.user) return json({ error: error?.message ?? "No se pudo crear." }, 400);
      try {
        const { error: e } = await admin.from("perfiles")
          .insert({ id: data.user.id, correo, ...datos, debe_cambiar_password: true });
        if (e) throw e;
        await guardarAccesos(data.user.id);
      } catch (e) {
        await admin.auth.admin.deleteUser(data.user.id); // no dejar cuentas a medias
        throw e;
      }
      return json({ password_temporal: password });
    }

    if (c.accion === "editar") {
      if (c.id === user.id && (!datos.activo || datos.rol !== "admin")) {
        return json({ error: "No puedes quitarte tu propio acceso." }, 400);
      }
      const { error } = await admin.from("perfiles").update(datos).eq("id", c.id);
      if (error) return json({ error: error.message }, 400);
      await guardarAccesos(String(c.id));
      await admin.auth.admin.updateUserById(String(c.id), { ban_duration: datos.activo ? "none" : "876000h" });
      return json({ ok: true });
    }
    return json({ error: "Acción no reconocida." }, 400);
  } catch (e) {
    return json({ error: (e as Error).message }, 500);
  }
});
