'use strict';
const CLAVE='humberto-demo-v1';
const REAL=CONFIG.MODO==='supabase';
const LOGO='logo.png',MARCA='marca.png';
const ESTADOS={nuevo:'Nuevo',revision:'En revisión',cambios:'Requiere cambios',aprobado:'Aprobado',programado:'Programado',publicado:'Publicado',pausado:'Pausado',cancelado:'Cancelado'};
const ROLES={admin:'Administrador',edicion:'Edición',consulta:'Consulta'};
const PLAT=['Facebook','Instagram','TikTok','WhatsApp','YouTube','Sitio web'];
const TIPOS=['Publicación','Historia','Reel o video','Carrusel','Cartel','Promoción','Otro'];
const PROY_EST={planeacion:'En planeación',ejecucion:'En ejecución',pausado:'Pausado',concluido:'Concluido'};
const ACT_EST={pendiente:'Por hacer',proceso:'En proceso',listo:'Listo'};
const GIROS={
 'Pastelería y alimentos':{c:['Producto','Promoción','Fechas especiales','Testimonios','Detrás de cámaras'],a:['Pasteles','Postres','Pedidos especiales']},
 'Agencia de viajes':{c:['Destinos','Promoción','Consejos de viaje','Testimonios','Fechas especiales'],a:['Nacionales','Internacionales','Grupos']},
 'Salud y belleza':{c:['Servicios','Consejos','Promoción','Antes y después','Testimonios'],a:['Consulta','Tratamientos']},
 'Comercio':{c:['Producto','Promoción','Novedades','Fechas especiales'],a:['Tienda','Pedidos en línea']},
 'Educación':{c:['Vida académica','Comunidad','Logros','Inscripciones'],a:['Preescolar','Primaria','Secundaria']},
 'Otro giro':{c:['Informativo','Promoción','Fechas especiales','Testimonios'],a:['General']}};

// ---------- utilidades ----------
function h(tag,attrs,...hijos){const e=document.createElement(tag);for(const[k,v]of Object.entries(attrs||{})){if(v==null||v===false)continue;if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k==='value')e._v=v;else e.setAttribute(k,v===true?'':v);}e.append(...hijos.flat(9).filter(x=>x!=null&&x!==false));if(e._v!=null)e.value=e._v;return e;}
const uid=()=>crypto.randomUUID?.()??Date.now().toString(36)+Math.random().toString(36).slice(2,10);
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const dia=n=>{const d=new Date();d.setDate(d.getDate()+n);return iso(d);};
const HOY=dia(0);
const aFecha=s=>new Date(s+'T12:00:00');
const fecha=s=>s?aFecha(s).toLocaleDateString('es-MX',{day:'numeric',month:'short'}):'—';
const mesNombre=m=>{const t=aFecha(m+'-01').toLocaleDateString('es-MX',{month:'long',year:'numeric'});return t[0].toUpperCase()+t.slice(1);};
const num=n=>Number(n||0).toLocaleString('es-MX');
const dinero=n=>'$'+Number(n||0).toLocaleString('es-MX');

// ---------- datos de ejemplo ----------
function semilla(){
 const neg=(id,nombre,giro,color,meta)=>({id,nombre,giro,color,meta,contacto:'Contacto de ejemplo',telefono:'',facebook:'',instagram:'',activo:true,categorias:[...GIROS[giro].c],areas:[...GIROS[giro].a]});
 const d={negocios:[neg('n1','Pastelería Luna','Pastelería y alimentos','#E600A9',12),neg('n2','Viajes Horizonte','Agencia de viajes','#087BEE',10)],
 usuarios:[{id:'u1',nombre:'Humberto',correo:'humberto@demo.mx',rol:'admin',negocios:[],aprueba:[],activo:true},
  {id:'u2',nombre:'Ana (ejemplo)',correo:'ana@demo.mx',rol:'edicion',negocios:['n1','n2'],aprueba:[],activo:true},
  {id:'u3',nombre:'Luis (ejemplo)',correo:'luis@demo.mx',rol:'consulta',negocios:['n1'],aprueba:[],activo:true}],
 proyectos:[{id:'p1',neg:'n1',nombre:'Temporada de roscas',objetivo:'Levantar pedidos anticipados de rosca de Reyes.',inicio:dia(-5),fin:dia(30),estado:'ejecucion',responsable:'Humberto'},
  {id:'p2',neg:'n2',nombre:'Vacaciones de invierno',objetivo:'Vender paquetes de fin de año.',inicio:dia(-30),fin:dia(15),estado:'ejecucion',responsable:'Ana (ejemplo)'}],
 actividades:[{id:'a1',proy:'p1',nombre:'Sesión de fotos de roscas',fecha:dia(2),responsable:'Ana (ejemplo)',estado:'proceso'},{id:'a2',proy:'p1',nombre:'Definir precios de preventa',fecha:dia(-3),responsable:'Humberto',estado:'listo'},{id:'a3',proy:'p2',nombre:'Pedir fotos de destinos',fecha:dia(-1),responsable:'Ana (ejemplo)',estado:'pendiente'}],
 contenidos:[]};
 const filas=[['n1',null,'Pastel de la semana',-34,'publicado','Producto',['Facebook','Instagram'],[120,14,9,2100]],
  ['n1',null,'Cliente feliz: boda de otoño',-24,'publicado','Testimonios',['Facebook'],[96,11,4,1500]],
  ['n1',null,'Así decoramos un pastel',-6,'publicado','Detrás de cámaras',['Instagram','TikTok'],[310,42,35,6800]],
  ['n1','p1','Preventa de roscas abierta',-2,'publicado','Promoción',['Facebook','WhatsApp'],[184,57,41,3900]],
  ['n1','p1','Rosca rellena de nata',0,'programado','Producto',['Facebook','Instagram']],
  ['n1',null,'Posadas: mesa de postres',3,'revision','Fechas especiales',['Facebook']],
  ['n1','p1','Video: horneando la primera rosca',8,'nuevo','Detrás de cámaras',['TikTok']],
  ['n1',null,'Horario de diciembre',5,'cambios','Promoción',['Facebook']],
  ['n2',null,'5 playas para diciembre',-28,'publicado','Destinos',['Facebook','Instagram'],[88,12,19,2600]],
  ['n2','p2','Paquete Año Nuevo en la playa',-4,'publicado','Promoción',['Facebook'],[67,23,8,1800]],
  ['n2','p2','Qué llevar si viajas con frío',-1,'aprobado','Consejos de viaje',['Instagram']],
  ['n2','p2','Últimos lugares: pueblos mágicos',2,'programado','Destinos',['Facebook','WhatsApp']],
  ['n2',null,'Testimonio: viaje familiar',6,'revision','Testimonios',['Facebook']]];
 d.contenidos=filas.map(([neg,proy,titulo,off,estado,categoria,plataformas,r],i)=>({id:'c'+i,neg,proy,titulo,copy:'Texto de ejemplo para “'+titulo+'”.',tipo:/Video|decoramos/.test(titulo)?'Reel o video':'Publicación',categoria,area:'',plataformas,responsable:i%2?'Ana (ejemplo)':'Humberto',fecha:dia(off),hora:'17:00',estado,link:'',pauta:i===3?500:i===9?800:0,reacciones:r?.[0]||0,comentarios:r?.[1]||0,compartidos:r?.[2]||0,alcance:r?.[3]||0,aprobo:['aprobado','programado','publicado'].includes(estado)?'Humberto':'',historial:[{f:dia(Math.min(off,0)-3),q:'Humberto',t:'Contenido creado (ejemplo)'}]}));
 return d;
}

let D;
if(REAL)D={negocios:[],usuarios:[],proyectos:[],actividades:[],contenidos:[]};
else{try{D=JSON.parse(localStorage.getItem(CLAVE));}catch{}if(!D||!D.negocios)D=semilla();}
const mensaje=e=>/duplicate key/i.test(e?.message)?'Ya existe un registro con ese nombre.':/row-level security|permission denied/i.test(e?.message)?'No tienes permiso para esta acción.':/Failed to fetch/i.test(e?.message)?'Sin conexión con el servidor.':e?.message||'Ocurrió un error.';
function guardar(){
 if(!REAL){try{localStorage.setItem(CLAVE,JSON.stringify(D));}catch{}return;}
 DB.sincronizar(D).then(refrescar,e=>{cerrar();refrescar();toast('No se guardó: '+mensaje(e));});
}
function refrescar(){
 if(!yo)return;
 yo=D.usuarios.find(u=>u.id===yo.id)||yo;pintar();
 const abierto=document.querySelector('.velo [data-contenido]')?.dataset.contenido;
 if(abierto){if(D.contenidos.some(c=>c.id===abierto))verContenido(abierto);else cerrar();}
}

// ---------- sesión y permisos ----------
let yo=null;
const V={vista:'general',neg:null,tab:'inicio',proy:null,mes:HOY.slice(0,7),obs:'',f:{q:'',estado:'',plat:''},calNeg:''};
const esAdmin=()=>yo.rol==='admin';
const edita=()=>yo.rol!=='consulta';
const informa=()=>yo.rol!=='edicion';
const aprueba=n=>esAdmin()||yo.aprueba.includes(n);
const misNeg=()=>D.negocios.filter(n=>esAdmin()||yo.negocios.includes(n.id));
const negocio=id=>D.negocios.find(n=>n.id===id);
const contDe=ids=>D.contenidos.filter(c=>ids.includes(c.neg));
const atrasado=c=>c.fecha&&c.fecha<HOY&&!['publicado','cancelado','pausado'].includes(c.estado);
const chip=e=>h('span',{class:'chip e-'+e},ESTADOS[e]);
const punto=color=>h('span',{class:'punto',style:'background:'+color});

// ---------- componentes ----------
let tToast;
function toast(t){document.querySelector('.toast')?.remove();const e=h('div',{class:'toast',role:'status'},t);document.body.append(e);clearTimeout(tToast);tToast=setTimeout(()=>e.remove(),3500);}
const btn=(t,onclick,clase='')=>h('button',{type:'button',class:'btn '+clase,onclick},t);
function modal(titulo,...cuerpo){cerrar();const v=h('div',{class:'velo',onclick:e=>{if(e.target===v)cerrar();}},h('div',{class:'modal',role:'dialog','aria-modal':'true','aria-label':titulo},h('header',null,h('h2',null,titulo),btn('Cerrar',cerrar,'sm')),...cuerpo));document.body.append(v);}
function cerrar(){document.querySelector('.velo')?.remove();}
addEventListener('keydown',e=>{if(e.key==='Escape')cerrar();});
// campos: [clave, etiqueta, tipo, opciones]
function formulario(campos,ini,alGuardar,texto='Guardar'){
 const ctr={},err=h('p',{class:'error full',role:'alert'});
 const nodos=campos.map(([k,et,tipo='text',ops])=>{
  const id='f-'+k;let c;
  if(tipo==='checks'){const val=ini[k]||[];c=h('div',{class:'checks'},ops.map(([v,t])=>h('label',null,h('input',{type:'checkbox',value:v,checked:val.includes(v)}),t)));ctr[k]=()=>[...c.querySelectorAll('input:checked')].map(x=>x.value);return h('div',{class:'campo full'},h('label',null,et),c);}
  if(tipo==='select')c=h('select',{id,value:ini[k]??''},ops.map(([v,t])=>h('option',{value:v},t)));
  else if(tipo==='area')c=h('textarea',{id,value:ini[k]??''});
  else c=h('input',{id,type:tipo,value:ini[k]??'',min:tipo==='number'?0:null});
  ctr[k]=()=>tipo==='number'?Math.max(0,Number(c.value)||0):c.value.trim();
  return h('div',{class:'campo'+(tipo==='area'?' full':'')},h('label',{for:id},et),c);});
 return h('form',{class:'form',novalidate:true,onsubmit:e=>{e.preventDefault();const o={};for(const k in ctr)o[k]=ctr[k]();const m=alGuardar(o);if(m===false)return;if(m)err.textContent=m;else{guardar();cerrar();pintar();toast('Guardado.');}}},nodos,err,h('div',{class:'full'},h('button',{type:'submit',class:'btn pri'},texto)));
}
const tablaH=(cab,filas,vacio)=>filas.length?h('div',{class:'tw'},h('table',null,h('thead',null,h('tr',null,cab.map(c=>h('th',null,c)))),h('tbody',null,filas.map(f=>h('tr',null,f.map(c=>h('td',null,c))))))):h('div',{class:'tarjeta muted'},vacio);
const kpi=(n,t,al)=>h('div',{class:'kpi'+(al&&n?' alerta':'')},h('b',null,String(n)),h('span',null,t));
const cab=(titulo,sub,...acc)=>h('div',{class:'cab'},h('div',null,h('h1',null,titulo),sub&&h('p',{class:'muted'},sub)),h('div',{class:'acciones'},acc));
const kpisDe=cs=>h('div',{class:'kpis'},kpi(cs.filter(c=>c.estado==='revision').length,'Por aprobar'),kpi(cs.filter(c=>c.estado==='programado').length,'Programados'),kpi(cs.filter(atrasado).length,'Atrasados',true),kpi(cs.filter(c=>c.estado==='publicado'&&c.fecha.startsWith(HOY.slice(0,7))).length,'Publicados este mes'));
function listaCont(titulo,cs,vacio,conNeg){return h('section',{class:'tarjeta'},h('h2',null,titulo),cs.length?h('ul',{class:'lista'},cs.slice(0,6).map(c=>h('li',null,h('div',null,h('button',{type:'button',class:'link',onclick:()=>verContenido(c.id)},c.titulo),h('div',{class:'small muted'},[conNeg&&negocio(c.neg).nombre,fecha(c.fecha)+' '+c.hora,c.responsable].filter(Boolean).join(' · '))),chip(c.estado)))):h('p',{class:'muted'},vacio));}
const proximos=cs=>cs.filter(c=>c.fecha>=HOY&&!['publicado','cancelado','pausado'].includes(c.estado)).sort((a,b)=>(a.fecha+a.hora).localeCompare(b.fecha+b.hora));

// ---------- panel general ----------
function vGeneral(){
 const ns=misNeg().filter(n=>n.activo),cs=contDe(ns.map(n=>n.id));
 return [cab('Hola, '+yo.nombre.split(' ')[0],'Así van todos tus negocios hoy.',esAdmin()&&btn('+ Registrar negocio',()=>formNegocio(),'pri')),kpisDe(cs),
 tablaH(['Negocio','Giro','Por aprobar','Programados','Atrasados','Avance del mes','Próxima'],ns.map(n=>{const x=contDe([n.id]),p=proximos(x)[0],pub=x.filter(c=>c.estado==='publicado'&&c.fecha.startsWith(HOY.slice(0,7))).length;
  return [h('div',{style:'display:flex;gap:8px;align-items:center'},punto(n.color),h('button',{type:'button',class:'link',onclick:()=>irNeg(n.id)},n.nombre)),n.giro,x.filter(c=>c.estado==='revision').length,x.filter(c=>c.estado==='programado').length,x.filter(atrasado).length,n.meta?`${pub} de ${n.meta}`:String(pub),p?fecha(p.fecha)+' '+p.hora:'—'];}),'Todavía no hay negocios. Registra el primero.'),
 h('div',{class:'dos'},listaCont('Próximas publicaciones',proximos(cs),'Nada próximo.',true),listaCont('Atrasados',cs.filter(atrasado),'Todo al día.',true))];
}
function vNegocios(){return [cab('Negocios',`${misNeg().length} registrados`,esAdmin()&&btn('+ Registrar negocio',()=>formNegocio(),'pri')),
 tablaH(['Negocio','Giro','Contacto','Publicaciones al mes','Estado',''],misNeg().map(n=>[h('div',{style:'display:flex;gap:8px;align-items:center'},punto(n.color),h('button',{type:'button',class:'link',onclick:()=>irNeg(n.id)},n.nombre)),n.giro,[n.contacto,n.telefono].filter(Boolean).join(' · ')||'—',n.meta||'—',n.activo?'Activo':'En pausa',esAdmin()?btn('Editar',()=>formNegocio(n),'sm'):'']),'Sin negocios asignados.')];}
function formNegocio(n){
 modal(n?'Editar negocio':'Registrar negocio',formulario([['nombre','Nombre del negocio'],['giro','Giro','select',Object.keys(GIROS).map(g=>[g,g])],['contacto','Persona de contacto'],['telefono','Teléfono','tel'],['facebook','Página de Facebook (enlace)','url'],['instagram','Instagram (enlace)','url'],['meta','Publicaciones acordadas al mes','number'],['color','Color del negocio','color'],...(n?[['activo','Estado','select',[['si','Activo'],['no','En pausa']]]]:[])],
 n?{...n,activo:n.activo?'si':'no'}:{giro:'Pastelería y alimentos',color:'#003DA5',meta:12},o=>{
  if(!o.nombre)return 'Escribe el nombre del negocio.';
  if(D.negocios.some(x=>x.nombre.toLowerCase()===o.nombre.toLowerCase()&&x.id!==n?.id))return 'Ya hay un negocio con ese nombre.';
  if(n)Object.assign(n,o,{activo:o.activo==='si'});
  else{const nuevo={...o,id:uid(),activo:true,categorias:[...GIROS[o.giro].c],areas:[...GIROS[o.giro].a]};D.negocios.push(nuevo);Object.assign(V,{vista:'negocio',neg:nuevo.id,tab:'inicio'});}
 }));
}
function irNeg(id){Object.assign(V,{vista:'negocio',neg:id,tab:'inicio',proy:null,f:{q:'',estado:'',plat:''},obs:''});pintar();scrollTo(0,0);}

// ---------- contenidos ----------
function formContenido(n,c){
 const equipo=D.usuarios.filter(u=>u.activo&&(u.rol==='admin'||u.negocios.includes(n.id))).map(u=>[u.nombre,u.nombre]);
 if(c?.responsable&&!equipo.some(e=>e[0]===c.responsable))equipo.push([c.responsable,c.responsable]);
 const proys=[['','Sin proyecto (publicación suelta)'],...D.proyectos.filter(p=>p.neg===n.id).map(p=>[p.id,p.nombre])];
 const op=a=>a.map(x=>[x,x]);
 modal(c?'Editar contenido':'Nuevo contenido',formulario([['titulo','Título'],['proy','Proyecto o campaña','select',proys],['copy','Texto de la publicación','area'],['tipo','Tipo','select',op(TIPOS)],['categoria','Categoría','select',op(n.categorias)],['area','Área o línea','select',[['','—'],...op(n.areas)]],['responsable','Responsable','select',equipo],['fecha','Fecha de publicación','date'],['hora','Hora','time'],['plataformas','Plataformas','checks',op(PLAT)],['link','Enlace al diseño o video','url'],['pauta','Pauta pagada ($)','number'],['alcance','Alcance','number'],['reacciones','Reacciones','number'],['comentarios','Comentarios','number'],['compartidos','Compartidos','number']],
 c||{proy:V.proy||'',tipo:'Publicación',categoria:n.categorias[0],responsable:yo.nombre,fecha:HOY,hora:'17:00',plataformas:['Facebook']},o=>{
  if(!o.titulo)return 'Escribe el título.';if(!o.fecha)return 'Elige la fecha de publicación.';if(!o.plataformas.length)return 'Marca al menos una plataforma.';
  o.proy=o.proy||null;
  if(!c){D.contenidos.push({...o,id:uid(),neg:n.id,estado:'nuevo',aprobo:'',historial:[{f:HOY,q:yo.nombre,t:'Contenido creado'}]});return;}
  const cambio=c.copy!==o.copy||c.link!==o.link||String(c.plataformas)!==String(o.plataformas);
  Object.assign(c,o);c.historial.push({f:HOY,q:yo.nombre,t:'Contenido editado'});
  if(cambio&&c.aprobo&&c.estado!=='publicado'){c.aprobo='';if(['aprobado','programado'].includes(c.estado))c.estado='revision';c.historial.push({f:HOY,q:yo.nombre,t:'Cambió el texto, enlace o plataforma: requiere nueva aprobación'});}
 }));
}
function cambiar(c,estado,nota){c.estado=estado;c.nota=nota||'';if(estado==='aprobado')c.aprobo=yo.nombre;if(['nuevo','revision','cambios'].includes(estado))c.aprobo='';c.historial.push({f:HOY,q:yo.nombre,t:ESTADOS[estado]+(nota?': '+nota:'')});guardar();pintar();verContenido(c.id);toast('Estado: '+ESTADOS[estado]);}
function verContenido(id){
 const c=D.contenidos.find(x=>x.id===id),n=negocio(c.neg);
 const motivo=h('input',{id:'motivo',type:'text',placeholder:'Qué hay que cambiar'}),err=h('p',{class:'error',role:'alert'});
 const acc=[];
 if(edita()){
  if(['nuevo','cambios'].includes(c.estado))acc.push(btn('Enviar a revisión',()=>cambiar(c,'revision'),'pri'));
  if(c.estado==='aprobado')acc.push(btn('Marcar como programado',()=>cambiar(c,'programado'),'pri'));
  if(['aprobado','programado'].includes(c.estado))acc.push(btn('Marcar como publicado',()=>cambiar(c,'publicado'),'mag'));
  if(c.estado==='pausado'||c.estado==='cancelado')acc.push(btn('Reactivar',()=>cambiar(c,'nuevo'),'pri'));
  else if(c.estado!=='publicado')acc.push(btn('Pausar',()=>cambiar(c,'pausado')),btn('Cancelar contenido',()=>cambiar(c,'cancelado')));
  acc.push(btn('Editar',()=>formContenido(n,c)));
  let seguro=false;const del=btn('Eliminar',()=>{if(!seguro){seguro=true;del.textContent='Confirmar: eliminar';return;}D.contenidos=D.contenidos.filter(x=>x!==c);guardar();cerrar();pintar();toast('Contenido eliminado.');});acc.push(del);
 }
 const dato=(a,b)=>h('div',null,h('div',{class:'small muted'},a),h('div',null,b||'—'));
 modal(c.titulo,h('div',{class:'acciones','data-contenido':c.id},chip(c.estado),atrasado(c)&&h('span',{class:'chip e-cambios'},'Atrasado')),
  h('p',{style:'white-space:pre-wrap'},c.copy||'Sin texto todavía.'),
  h('div',{class:'form'},dato('Negocio',n.nombre),dato('Proyecto',D.proyectos.find(p=>p.id===c.proy)?.nombre),dato('Publicación',fecha(c.fecha)+' · '+c.hora),dato('Plataformas',c.plataformas.join(', ')),dato('Categoría y tipo',c.categoria+' · '+c.tipo),dato('Responsable',c.responsable),dato('Enlace',c.link),dato('Pauta pagada',dinero(c.pauta)),dato('Aprobó',c.aprobo),dato('Resultados',`Alcance ${num(c.alcance)} · ${num(c.reacciones+c.comentarios+c.compartidos)} interacciones`)),
  c.estado==='revision'&&aprueba(c.neg)&&h('div',{class:'tarjeta',style:'display:grid;gap:8px'},h('h2',null,'Revisión'),h('div',{class:'campo'},h('label',{for:'motivo'},'Motivo (solo si pides cambios)'),motivo),err,h('div',{class:'acciones'},btn('Aprobar',()=>cambiar(c,'aprobado'),'pri'),btn('Pedir cambios',()=>{if(!motivo.value.trim())err.textContent='Escribe qué hay que cambiar.';else cambiar(c,'cambios',motivo.value.trim());}))),
  h('div',{class:'acciones'},acc),
  h('details',null,h('summary',null,'Historial'),h('ul',{class:'lista'},[...c.historial].reverse().map(x=>h('li',null,h('div',null,x.t),h('span',{class:'small muted'},x.q+' · '+fecha(x.f)))))));
}
function tablaCont(cs){return tablaH(['Contenido','Categoría','Plataformas','Responsable','Fecha','Estado'],cs.map(c=>[h('div',null,h('button',{type:'button',class:'link',onclick:()=>verContenido(c.id)},c.titulo),h('div',{class:'small muted'},D.proyectos.find(p=>p.id===c.proy)?.nombre||'')),c.categoria,c.plataformas.join(', '),c.responsable,fecha(c.fecha),chip(c.estado)]),'No hay contenidos con estos filtros.');}
function tabContenidos(n){
 const cont=h('div');
 const pinta=()=>{const q=V.f.q.toLowerCase();cont.replaceChildren(tablaCont(contDe([n.id]).filter(c=>(!V.f.estado||c.estado===V.f.estado)&&(!V.f.plat||c.plataformas.includes(V.f.plat))&&(c.titulo+' '+c.copy).toLowerCase().includes(q)).sort((a,b)=>b.fecha.localeCompare(a.fecha))));};
 const sel=(k,et,ops)=>h('div',{class:'campo'},h('label',{for:'fl-'+k},et),h('select',{id:'fl-'+k,value:V.f[k],onchange:e=>{V.f[k]=e.target.value;pinta();}},h('option',{value:''},'Todos'),ops.map(([v,t])=>h('option',{value:v},t))));
 pinta();
 return [h('div',{class:'filtros'},h('div',{class:'campo'},h('label',{for:'fl-q'},'Buscar'),h('input',{id:'fl-q',type:'search',value:V.f.q,oninput:e=>{V.f.q=e.target.value;pinta();}})),sel('estado','Estado',Object.entries(ESTADOS)),sel('plat','Plataforma',PLAT.map(p=>[p,p]))),cont];
}

// ---------- proyectos ----------
function formProyecto(n,p){modal(p?'Editar proyecto':'Nuevo proyecto o campaña',formulario([['nombre','Nombre'],['responsable','Responsable'],['objetivo','Objetivo','area'],['inicio','Inicio','date'],['fin','Fin','date'],['estado','Estado','select',Object.entries(PROY_EST)]],p||{responsable:yo.nombre,inicio:HOY,estado:'planeacion'},o=>{if(!o.nombre)return 'Escribe el nombre.';if(o.fin&&o.fin<o.inicio)return 'La fecha final no puede ser anterior al inicio.';if(p)Object.assign(p,o);else D.proyectos.push({...o,id:uid(),neg:n.id});}));}
function formActividad(p,a){modal(a?'Editar actividad':'Nueva actividad',formulario([['nombre','Actividad'],['responsable','Responsable'],['fecha','Fecha límite','date'],['estado','Estado','select',Object.entries(ACT_EST)]],a||{responsable:yo.nombre,fecha:HOY,estado:'pendiente'},o=>{if(!o.nombre)return 'Escribe la actividad.';if(a)Object.assign(a,o);else D.actividades.push({...o,id:uid(),proy:p.id});}));}
function tabProyectos(n){
 const p=D.proyectos.find(x=>x.id===V.proy&&x.neg===n.id);
 if(p){const as=D.actividades.filter(a=>a.proy===p.id);return [h('div',null,btn('← Todos los proyectos',()=>{V.proy=null;pintar();},'sm')),cab(p.nombre,p.objetivo,edita()&&btn('Editar proyecto',()=>formProyecto(n,p))),
  cab('Actividades','',edita()&&btn('+ Actividad',()=>formActividad(p),'pri')),
  tablaH(['Actividad','Responsable','Fecha límite','Estado',''],as.map(a=>[a.nombre,a.responsable,fecha(a.fecha)+(a.estado!=='listo'&&a.fecha<HOY?' · vencida':''),ACT_EST[a.estado],edita()?btn('Editar',()=>formActividad(p,a),'sm'):'']),'Sin actividades todavía.'),
  cab('Contenidos del proyecto','',edita()&&btn('+ Contenido',()=>formContenido(n),'pri')),tablaCont(D.contenidos.filter(c=>c.proy===p.id))];}
 return [cab('Proyectos y campañas','Son opcionales: úsalos para temporadas, promociones o eventos.',edita()&&btn('+ Proyecto',()=>formProyecto(n),'pri')),
  tablaH(['Proyecto','Responsable','Periodo','Actividades','Contenidos','Estado'],D.proyectos.filter(x=>x.neg===n.id).map(x=>{const a=D.actividades.filter(y=>y.proy===x.id);return [h('button',{type:'button',class:'link',onclick:()=>{V.proy=x.id;pintar();}},x.nombre),x.responsable,fecha(x.inicio)+' → '+fecha(x.fin),a.length?`${a.filter(y=>y.estado==='listo').length} de ${a.length} listas`:'—',D.contenidos.filter(c=>c.proy===x.id).length,PROY_EST[x.estado]];}),'Este negocio todavía no tiene proyectos.')];
}

// ---------- calendario ----------
function calendario(ids){
 const [a,m]=V.mes.split('-').map(Number),ini=new Date(a,m-1,1),desfase=(ini.getDay()+6)%7,dias=new Date(a,m,0).getDate();
 const cs=contDe(ids).filter(c=>c.estado!=='cancelado');
 const celdas=['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'].map(d=>h('div',{class:'dn'},d));
 for(let i=0;i<Math.ceil((desfase+dias)/7)*7;i++){const d=i-desfase+1;if(d<1||d>dias){celdas.push(h('div',{class:'fuera'}));continue;}const f=`${V.mes}-${String(d).padStart(2,'0')}`;
  celdas.push(h('div',{class:f===HOY?'hoy':''},h('span',{class:'small'},d),cs.filter(c=>c.fecha===f).map(c=>h('button',{type:'button',class:'ev',style:'border-color:'+negocio(c.neg).color,title:negocio(c.neg).nombre+': '+c.titulo+' ('+ESTADOS[c.estado]+')',onclick:()=>verContenido(c.id)},c.titulo))));}
 const mover=n=>{V.mes=iso(new Date(a,m-1+n,1)).slice(0,7);pintar();};
 return [h('div',{class:'cab'},h('h2',null,mesNombre(V.mes)),h('div',{class:'acciones'},btn('← Anterior',()=>mover(-1),'sm'),btn('Siguiente →',()=>mover(1),'sm'))),h('div',{class:'tw'},h('div',{class:'cal'},celdas))];
}
function vCalendario(){const ns=misNeg();return [cab('Calendario general','El color de cada publicación indica el negocio.'),h('div',{class:'acciones'},ns.map(n=>h('span',{style:'display:flex;gap:6px;align-items:center'},punto(n.color),n.nombre))),...calendario(ns.map(n=>n.id))];}

// ---------- informes ----------
function barras(titulo,pares){const max=Math.max(1,...pares.map(p=>p[1]));return h('div',null,h('h2',null,titulo),pares.length?pares.map(([t,v])=>h('div',{class:'barra-f'},h('span',null,t),h('div',null,h('i',{style:`width:${v/max*100}%`})),h('b',null,v))):h('p',{class:'small muted'},'Sin datos en este periodo.'));}
function hojaInforme(n){
 const cs=contDe([n.id]).filter(c=>c.fecha.startsWith(V.mes)&&c.estado!=='cancelado').sort((a,b)=>a.fecha.localeCompare(b.fecha));
 const pub=cs.filter(c=>c.estado==='publicado'),suma=k=>pub.reduce((s,c)=>s+(c[k]||0),0);
 const cuenta=f=>{const o={};pub.forEach(c=>[f(c)].flat().forEach(k=>o[k]=(o[k]||0)+1));return Object.entries(o).sort((a,b)=>b[1]-a[1]);};
 const proys=D.proyectos.filter(p=>p.neg===n.id&&(!p.inicio||p.inicio.slice(0,7)<=V.mes)&&(!p.fin||p.fin.slice(0,7)>=V.mes));
 return h('article',{class:'hoja'},
  h('div',{class:'enc'},h('img',{src:LOGO,alt:'Humberto Comunicación Digital'}),h('div',{class:'t'},h('h1',null,'Informe de contenidos'),h('div',{style:'font-weight:800;font-size:17px'},n.nombre),h('div',{class:'muted'},mesNombre(V.mes)))),
  h('div',{class:'linea-marca'}),
  h('div',{class:'kpis'},kpi(n.meta?`${pub.length}/${n.meta}`:pub.length,'Publicaciones realizadas'),kpi(num(suma('alcance')),'Personas alcanzadas'),kpi(num(suma('reacciones')+suma('comentarios')+suma('compartidos')),'Interacciones'),kpi(dinero(cs.reduce((s,c)=>s+(c.pauta||0),0)),'Inversión en pauta')),
  h('div',{class:'dos'},barras('Publicado por plataforma',cuenta(c=>c.plataformas)),barras('Publicado por categoría',cuenta(c=>c.categoria))),
  h('div',null,h('h2',null,'Detalle del mes'),cs.length?h('div',{style:'overflow-x:auto'},h('table',null,h('thead',null,h('tr',null,['Fecha','Contenido','Plataformas','Estado','Alcance','Interacciones'].map(t=>h('th',null,t)))),h('tbody',null,cs.map(c=>h('tr',null,[fecha(c.fecha),c.titulo,c.plataformas.join(', '),ESTADOS[c.estado],c.estado==='publicado'?num(c.alcance):'—',c.estado==='publicado'?num(c.reacciones+c.comentarios+c.compartidos):'—'].map(x=>h('td',null,x))))))):h('p',{class:'muted'},'No hay contenidos en este mes.')),
  proys.length>0&&h('div',null,h('h2',null,'Proyectos y campañas'),h('ul',{class:'lista'},proys.map(p=>h('li',null,h('div',null,h('b',null,p.nombre),h('div',{class:'small muted'},p.objetivo)),h('span',{class:'small'},PROY_EST[p.estado]))))),
  h('div',null,h('h2',null,'Observaciones y siguientes pasos'),h('p',{id:'obs-hoja',style:'white-space:pre-wrap'},V.obs||'Sin observaciones.')),
  h('div',{class:'linea-marca'}),
  h('div',{class:'firma'},h('div',null,h('b',{style:'color:var(--marino);font-size:13px'},'HUMBERTO · Comunicación Digital'),h('div',null,'Redes sociales · Diseño · Contenido · Estrategia')),h('div',null,`Elaboró: ${yo.nombre} · ${aFecha(HOY).toLocaleDateString('es-MX',{day:'numeric',month:'long',year:'numeric'})}`)));
}
function tabInforme(n){return [h('div',{class:'filtros no-print',style:'align-items:end'},h('div',{class:'campo'},h('label',{for:'i-mes'},'Mes'),h('input',{id:'i-mes',type:'month',value:V.mes,onchange:e=>{if(e.target.value){V.mes=e.target.value;pintar();}}})),btn('Imprimir o guardar en PDF',()=>print(),'pri')),
 h('div',{class:'campo no-print'},h('label',{for:'i-obs'},'Observaciones para el cliente'),h('textarea',{id:'i-obs',value:V.obs,oninput:e=>{V.obs=e.target.value;document.getElementById('obs-hoja').textContent=V.obs||'Sin observaciones.';}})),hojaInforme(n)];}

// ---------- ajustes del negocio ----------
function tabAjustes(n){
 const lista=(k,titulo)=>{const inp=h('input',{id:'n-'+k,type:'text'});return h('section',{class:'tarjeta'},h('h2',null,titulo),h('ul',{class:'lista'},n[k].map(x=>h('li',null,h('div',null,x),btn('Quitar',()=>{if(k==='categorias'&&n[k].length===1){toast('Deja al menos una categoría.');return;}n[k]=n[k].filter(y=>y!==x);guardar();pintar();},'sm')))),h('form',{style:'display:flex;gap:8px;align-items:end;margin-top:10px',onsubmit:e=>{e.preventDefault();const v=inp.value.trim();if(v&&!n[k].includes(v)){n[k].push(v);guardar();pintar();}}},h('div',{class:'campo',style:'flex:1'},h('label',{for:'n-'+k},'Agregar'),inp),h('button',{type:'submit',class:'btn'},'Agregar')));};
 return [cab('Ajustes de '+n.nombre,'Cada negocio tiene sus propias listas.',btn('Editar datos del negocio',()=>formNegocio(n),'pri')),h('div',{class:'dos'},lista('categorias','Categorías'),lista('areas','Áreas o líneas'))];
}
function vNegocio(){
 const n=misNeg().find(x=>x.id===V.neg);if(!n){V.vista='general';return vGeneral();}
 const cs=contDe([n.id]);
 const tabs=[['inicio','Resumen'],['contenidos','Contenidos'],['proyectos','Proyectos'],['calendario','Calendario'],informa()&&['informes','Informes'],esAdmin()&&['ajustes','Ajustes']].filter(Boolean);
 const cuerpo={inicio:()=>[kpisDe(cs),h('div',{class:'dos'},listaCont('Esperan aprobación',cs.filter(c=>c.estado==='revision'),'Nada pendiente.'),listaCont('Requieren cambios',cs.filter(c=>c.estado==='cambios'),'Sin cambios pendientes.'),listaCont('Próximas publicaciones',proximos(cs),'Nada próximo.'),listaCont('Atrasados',cs.filter(atrasado),'Todo al día.'))],
  contenidos:()=>tabContenidos(n),proyectos:()=>tabProyectos(n),calendario:()=>calendario([n.id]),informes:()=>tabInforme(n),ajustes:()=>tabAjustes(n)};
 return [h('div',{class:'no-print',style:`height:5px;border-radius:9px;background:${n.color}`}),h('div',{class:'no-print'},cab(n.nombre,n.giro,edita()&&btn('+ Nuevo contenido',()=>formContenido(n),'pri'))),
  h('div',{class:'tabs no-print',role:'tablist'},tabs.map(([k,t])=>h('button',{type:'button',role:'tab','aria-selected':String(V.tab===k),onclick:()=>{V.tab=k;V.proy=null;pintar();}},t))),...cuerpo[V.tab]()];
}

// ---------- usuarios ----------
function formUsuario(u){
 const ns=D.negocios.map(n=>[n.id,n.nombre]);
 modal(u?'Editar usuario':'Nuevo usuario',h('p',{class:'small muted'},'El administrador ve todos los negocios. Edición y Consulta solo ven los que marques.'),formulario([['nombre','Nombre'],...(REAL&&u?[]:[['correo','Correo','email']]),['rol','Rol','select',Object.entries(ROLES)],['activo','Acceso','select',[['si','Activo'],['no','Desactivado']]],['negocios','Negocios que puede ver','checks',ns],['aprueba','Puede aprobar contenidos de','checks',ns]],
 u?{...u,activo:u.activo?'si':'no'}:{rol:'edicion',activo:'si'},o=>{
  o.activo=o.activo==='si';o.correo=(o.correo??u.correo).toLowerCase();
  if(!o.nombre||!/^\S+@\S+\.\S+$/.test(o.correo))return 'Escribe el nombre y un correo válido.';
  if(D.usuarios.some(x=>x.correo===o.correo&&x.id!==u?.id))return 'Ya existe un usuario con ese correo.';
  if(u?.id===yo.id&&(!o.activo||o.rol!=='admin'))return 'No puedes quitarte tu propio acceso de administrador.';
  o.aprueba=o.aprueba.filter(x=>o.negocios.includes(x));
  if(REAL){guardarUsuario(o,u);return false;}
  if(u)Object.assign(u,o);else D.usuarios.push({...o,id:uid()});
 }),REAL&&u&&u.id!==yo.id&&h('div',null,btn('Generar contraseña temporal',async()=>{try{const r=await DB.restablecer(u.id);credenciales(u.correo,r.password_temporal);}catch(e){toast(mensaje(e));}},'sm')));
}
let ocupado=false;
async function guardarUsuario(o,u){
 if(ocupado)return;ocupado=true;
 try{
  const r=u?await DB.editarUsuario({...o,id:u.id}):await DB.crearUsuario(o);
  await DB.cargar(D);cerrar();refrescar();
  if(u)toast('Guardado.');else credenciales(o.correo,r.password_temporal);
 }catch(e){const err=document.querySelector('.velo .error');if(err)err.textContent=mensaje(e);else toast(mensaje(e));}
 ocupado=false;
}
function credenciales(correo,password){modal('Contraseña temporal',h('p',null,'Cópiala ahora: no se volverá a mostrar. La persona la cambiará al entrar.'),h('p',null,'Correo: ',h('b',null,correo)),h('p',null,'Contraseña: ',h('code',{style:'font-size:18px'},password)));}
function respaldo(){const a=h('a',{href:URL.createObjectURL(new Blob([JSON.stringify(D,null,2)],{type:'application/json'})),download:`respaldo-panel-${HOY}.json`});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
function vUsuarios(){return [cab('Usuarios del equipo','Solo tu equipo entra al panel.',btn('Descargar respaldo',respaldo),btn('+ Nuevo usuario',()=>formUsuario(),'pri')),
 tablaH(['Persona','Rol','Negocios','Aprueba en','Acceso',''],D.usuarios.map(u=>{const noms=a=>a.map(i=>negocio(i)?.nombre).filter(Boolean).join(', ')||'—';return [h('div',null,h('b',null,u.nombre),h('div',{class:'small muted'},u.correo)),ROLES[u.rol],u.rol==='admin'?'Todos':noms(u.negocios),u.rol==='admin'?'Todos':noms(u.aprueba),u.activo?'Activo':'Desactivado',btn('Editar',()=>formUsuario(u),'sm')];}),'Sin usuarios.')];}

// ---------- estructura ----------
const raiz=document.getElementById('raiz');
function pintar(){
 if(!yo)return acceso();
 const item=(t,activo,onclick,extra)=>h('button',{type:'button','aria-current':activo?'page':null,onclick},extra,t);
 const ir=v=>()=>{V.vista=v;V.proy=null;pintar();scrollTo(0,0);};
 const vistas={general:vGeneral,negocios:vNegocios,calendario:vCalendario,usuarios:vUsuarios,negocio:vNegocio};
 let seguro=false;const reset=btn('Restablecer ejemplos',()=>{if(!seguro){seguro=true;reset.textContent='Confirmar: borrar mis cambios';return;}D=semilla();guardar();yo=D.usuarios[0];V.vista='general';pintar();},'sm');
 const main=h('main',null,!REAL&&h('div',{class:'aviso'},h('span',null,'Demostración con datos de ejemplo. Lo que cambies se queda solo en este navegador.'),reset),vistas[V.vista]());
 raiz.replaceChildren(h('div',{class:'app'},h('aside',{class:'lado'},
  h('div',{class:'marca'},h('div',{class:'caja'},h('img',{src:MARCA,alt:''})),h('div',null,h('b',null,'HUMBERTO'),h('span',null,'Control de contenidos'))),
  h('nav',{class:'nav','aria-label':'Secciones'},item('Panel general',V.vista==='general',ir('general')),item('Negocios',V.vista==='negocios',ir('negocios')),item('Calendario general',V.vista==='calendario',ir('calendario')),esAdmin()&&item('Usuarios',V.vista==='usuarios',ir('usuarios')),
   h('div',{class:'sec'},'Mis negocios'),misNeg().filter(n=>n.activo).map(n=>item(n.nombre,V.vista==='negocio'&&V.neg===n.id,()=>irNeg(n.id),punto(n.color)))),
  h('div',{class:'pie'},h('div',null,h('b',null,yo.nombre),h('div',null,ROLES[yo.rol])),btn('Cerrar sesión',async()=>{if(REAL){await DB.salir();location.reload();return;}yo=null;pintar();},'sm'))),main));
}
function pantalla(...hijos){cerrar();raiz.replaceChildren(h('div',{class:'acceso'},h('form',{novalidate:true,onsubmit:e=>e.preventDefault()},h('img',{src:LOGO,alt:'Humberto Comunicación Digital'}),h('div',{class:'linea-marca'}),h('h1',{style:'text-align:center;font-size:19px'},'Control de contenidos'),...hijos)));return raiz.querySelector('form');}
const campo=(id,t,tipo,auto)=>h('div',{class:'campo'},h('label',{for:id},t),h('input',{id,type:tipo,autocomplete:auto}));
const valor=id=>document.getElementById(id).value.trim();
function acceso(error=''){
 if(!REAL){
  const sel=h('select',{id:'a-u'},D.usuarios.filter(u=>u.activo).map(u=>h('option',{value:u.id},`${u.nombre} · ${ROLES[u.rol]}`)));
  const f=pantalla(h('div',{class:'campo'},h('label',{for:'a-u'},'Entrar como'),sel),h('button',{type:'submit',class:'btn pri'},'Iniciar sesión'),h('p',{class:'small muted',style:'text-align:center'},'Demostración: eliges un usuario sin contraseña.'));
  f.addEventListener('submit',()=>{yo=D.usuarios.find(u=>u.id===sel.value);V.vista='general';pintar();});return;
 }
 const aviso=h('p',{class:'error',role:'alert'},error);
 const f=pantalla(campo('a-c','Correo','email','username'),campo('a-p','Contraseña','password','current-password'),aviso,h('button',{type:'submit',class:'btn pri'},'Iniciar sesión'),
  h('button',{type:'button',class:'link',onclick:async()=>{if(!valor('a-c')){aviso.textContent='Escribe tu correo primero.';return;}try{await DB.recuperar(valor('a-c'));aviso.textContent='Si el correo existe, te llegará un enlace.';}catch(e){aviso.textContent=mensaje(e);}}},'Olvidé mi contraseña'));
 f.addEventListener('submit',async()=>{aviso.textContent='';try{await abrir(await DB.entrar(valor('a-c'),document.getElementById('a-p').value));}catch(e){aviso.textContent=mensaje(e);}});
}
function nuevaPassword(){
 const aviso=h('p',{class:'error',role:'alert'});
 const f=pantalla(h('p',null,'Crea tu nueva contraseña (mínimo 8 caracteres).'),campo('n-1','Nueva contraseña','password','new-password'),campo('n-2','Repítela','password','new-password'),aviso,h('button',{type:'submit',class:'btn pri'},'Guardar contraseña'));
 f.addEventListener('submit',async()=>{const a=document.getElementById('n-1').value;if(a.length<8||a!==document.getElementById('n-2').value){aviso.textContent='Deben coincidir y tener al menos 8 caracteres.';return;}try{await abrir(await DB.cambiarPassword(a));}catch(e){aviso.textContent=mensaje(e);}});
}
async function abrir(perfil){
 if(!perfil)return acceso();
 if(perfil.debe_cambiar_password)return nuevaPassword();
 await DB.cargar(D);yo=D.usuarios.find(u=>u.id===perfil.id);V.vista='general';pintar();
}
async function arrancar(){
 if(!REAL)return pintar();
 try{const p=await DB.iniciar(nuevaPassword);if(!DB.recuperando)await abrir(p);}catch(e){acceso(mensaje(e));}
 // Al volver a la pestaña se traen los cambios del equipo
 addEventListener('focus',async()=>{if(yo&&!document.querySelector('.velo')&&!document.activeElement?.matches('input,textarea,select')){try{await DB.cargar(D);refrescar();}catch{}}});
}
arrancar();
