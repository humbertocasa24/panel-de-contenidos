// Conexión con Supabase. La base de datos vuelve a revisar todos los permisos.
'use strict';
const DB = (() => {
  let sb = null, base = null, cola = Promise.resolve(), recuperando = false;
  const COLS = {
    negocios: ['id','nombre','giro','color','meta','contacto','telefono','facebook','instagram','activo','categorias','areas'],
    proyectos: ['id','neg','nombre','objetivo','inicio','fin','estado','responsable'],
    actividades: ['id','proy','nombre','fecha','responsable','estado'],
    contenidos: ['id','neg','proy','titulo','copy','tipo','categoria','area','plataformas','responsable','fecha','hora','estado','link','pauta','alcance','reacciones','comentarios','compartidos','nota'],
  };
  const FECHAS = ['inicio','fin','fecha'];
  const chk = r => { if (r.error) throw r.error; return r.data; };
  const fila = (t, o) => Object.fromEntries(COLS[t].map(k => {
    let v = o[k]; if (v === undefined) v = k === 'nota' ? '' : null;
    if (v === '' && (FECHAS.includes(k) || k === 'proy')) v = null;
    return [k, Array.isArray(v) ? [...v] : v];
  }));
  const foto = d => Object.fromEntries(Object.keys(COLS).map(t => [t, new Map(d[t].map(o => [o.id, fila(t, o)]))]));

  async function todo(tabla, orden) {
    const out = [];
    for (let i = 0; ; i += 1000) {
      const r = chk(await sb.from(tabla).select('*').order(orden).range(i, i + 999));
      out.push(...r); if (r.length < 1000) return out;
    }
  }
  // Actualiza D sin cambiar los objetos que la pantalla ya tiene en uso
  function mezclar(lista, nuevas) {
    const previas = new Map((lista || []).map(o => [o.id, o]));
    return nuevas.map(n => Object.assign(previas.get(n.id) || {}, n));
  }
  async function cargar(D) {
    const [perfiles, accesos, negocios, proyectos, actividades, contenidos, historial] = await Promise.all([
      todo('perfiles','id'), todo('accesos','usuario_id'), todo('negocios','nombre'), todo('proyectos','id'),
      todo('actividades','id'), todo('contenidos','id'), todo('historial','id')]);
    const limpia = o => { for (const k of FECHAS) if (k in o && o[k] === null) o[k] = ''; return o; };
    D.usuarios = mezclar(D.usuarios, perfiles.map(p => ({ ...p,
      negocios: accesos.filter(a => a.usuario_id === p.id).map(a => a.negocio_id),
      aprueba: accesos.filter(a => a.usuario_id === p.id && a.aprueba).map(a => a.negocio_id) })));
    D.negocios = mezclar(D.negocios, negocios);
    D.proyectos = mezclar(D.proyectos, proyectos.map(limpia));
    D.actividades = mezclar(D.actividades, actividades.map(limpia));
    D.contenidos = mezclar(D.contenidos, contenidos.map(c => ({ ...limpia(c), pauta: Number(c.pauta),
      historial: historial.filter(h => h.contenido_id === c.id).map(h => ({ f: h.f, q: h.q, t: h.t })) })));
    base = foto(D);
    return D;
  }
  // Envía solo lo que cambió: filas nuevas, columnas modificadas y contenidos eliminados
  async function enviar(antes, ahora) {
    for (const t of Object.keys(COLS)) {
      for (const [id, f] of ahora[t]) {
        const v = antes[t].get(id);
        if (!v) { chk(await sb.from(t).insert(f)); continue; }
        const cambios = Object.fromEntries(Object.entries(f).filter(([k, x]) => JSON.stringify(x) !== JSON.stringify(v[k])));
        if (Object.keys(cambios).length && !chk(await sb.from(t).update(cambios).eq('id', id).select('id')).length)
          throw new Error('No tienes permiso para este cambio.');
      }
    }
    for (const id of antes.contenidos.keys())
      if (!ahora.contenidos.has(id) && !chk(await sb.from('contenidos').delete().eq('id', id).select('id')).length)
        throw new Error('No tienes permiso para eliminar.');
  }
  function sincronizar(D) {
    const antes = base, ahora = foto(D); base = ahora;
    cola = cola.then(async () => {
      let error = null;
      try { await enviar(antes, ahora); } catch (e) { error = e; }
      await cargar(D);
      if (error) throw error;
    });
    const res = cola; cola = cola.catch(() => {});
    return res;
  }
  async function funcion(cuerpo) {
    const { data, error } = await sb.functions.invoke('admin-usuarios', { body: cuerpo });
    if (error) { let m = error.message; try { m = (await error.context.json()).error || m; } catch {} throw new Error(m); }
    return data;
  }
  async function perfil() {
    const { data: { session } } = await sb.auth.getSession();
    if (!session) return null;
    const p = chk(await sb.from('perfiles').select('*').eq('id', session.user.id).maybeSingle());
    if (!p || !p.activo) { await sb.auth.signOut(); throw new Error('Tu cuenta no tiene acceso. Habla con el administrador.'); }
    return p;
  }
  return {
    async iniciar(alRecuperar) {
      if (!CONFIG.SUPABASE_URL || !CONFIG.SUPABASE_ANON_KEY) throw new Error('Faltan la URL y la llave en config.js');
      recuperando = /type=recovery/.test(location.hash);
      const { createClient } = await import(CONFIG.SUPABASE_JS);
      sb = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
      sb.auth.onAuthStateChange(ev => { if (ev === 'PASSWORD_RECOVERY') { recuperando = true; alRecuperar(); } });
      await sb.auth.getSession();
      if (recuperando) { alRecuperar(); return null; }
      return perfil();
    },
    get recuperando() { return recuperando; },
    cargar, sincronizar, perfil,
    async entrar(correo, password) {
      const { error } = await sb.auth.signInWithPassword({ email: correo, password });
      if (error) throw new Error(/invalid login/i.test(error.message) ? 'Correo o contraseña incorrectos.' : error.message);
      return perfil();
    },
    salir: () => sb.auth.signOut(),
    async recuperar(correo) { const { error } = await sb.auth.resetPasswordForEmail(correo, { redirectTo: location.origin + location.pathname }); if (error) throw error; },
    async cambiarPassword(nueva) {
      const { error } = await sb.auth.updateUser({ password: nueva }); if (error) throw error;
      chk(await sb.rpc('password_cambiada')); recuperando = false;
      history.replaceState(null, '', location.pathname);
      return perfil();
    },
    crearUsuario: d => funcion({ accion: 'crear', ...d }),
    editarUsuario: d => funcion({ accion: 'editar', ...d }),
    restablecer: id => funcion({ accion: 'restablecer', id }),
  };
})();
