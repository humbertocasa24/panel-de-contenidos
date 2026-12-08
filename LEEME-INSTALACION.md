# Panel Humberto · Control de contenidos — instalación

Todos los archivos van **sueltos** en la raíz del repositorio. Solo se edita `config.js`.

| Archivo | Para qué |
|---|---|
| `index.html`, `app.js`, `datos.js`, `estilos.css` | La página |
| `config.js` | Modo y llaves de Supabase |
| `logo.png`, `marca.png`, `Montserrat.ttf`, `OFL.txt` | Marca y tipografía (con su licencia) |
| `schema.sql` | Base de datos y permisos (se pega en Supabase) |
| `admin-usuarios.ts` | Función para crear usuarios (se pega en Supabase) |
| `mantener-activo.yml` | Opcional, evita que Supabase se pause |

## 1. GitHub
1. Crea un repositorio **nuevo** (por ejemplo `panel-humberto`), público.
2. *Add file → Upload files*: sube todos los archivos. *Commit changes*.
3. *Settings → Pages → Deploy from a branch*, rama `main`, carpeta `/ (root)`.
4. En unos minutos abre `https://TU-USUARIO.github.io/panel-humberto/`. Funciona en modo demostración.

## 2. Supabase (proyecto NUEVO, separado del colegio)
1. *New project*. Guarda la contraseña de la base de datos.
2. *SQL Editor → New query*: pega todo `schema.sql` y pulsa *Run*.
3. *Authentication → Sign In / Providers*: desactiva *Allow new users to sign up* (solo tú creas usuarios).

## 3. Tu cuenta de administrador
1. *Authentication → Users → Add user → Create new user*: tu correo y contraseña, marca *Auto Confirm User*. Copia el **UID**.
2. En *SQL Editor* ejecuta, cambiando los tres datos:
```sql
insert into public.perfiles (id, nombre, correo, rol)
values ('PEGA-AQUI-EL-UID', 'Humberto', 'tu@correo.com', 'admin');
```

## 4. Función para crear usuarios
*Edge Functions → Deploy a new function (Via Editor)*. Nombre exacto: `admin-usuarios`. Pega todo `admin-usuarios.ts` y pulsa *Deploy*.

## 5. Conectar la página
1. En Supabase, en la configuración de la API, copia la **Project URL** y la llave **anon public**.
2. En GitHub edita `config.js`: `MODO: 'supabase'`, y pega ambos valores. *Commit*.
3. En Supabase → *Authentication → URL Configuration*: pon la dirección de tu página en *Site URL* y en *Redirect URLs*.

## 6. Primer ingreso
Entra con tu correo, registra tus negocios y crea los usuarios del equipo. Cada usuario nuevo recibe una contraseña temporal que cambia al entrar.

## 7. Opcional: que Supabase no se pause
1. GitHub → *Settings → Secrets and variables → Actions*: crea `SUPABASE_URL` y `SUPABASE_ANON_KEY`.
2. *Add file → Create new file*, nombre `.github/workflows/mantener-activo.yml`, pega el contenido de `mantener-activo.yml`.

## Roles
| Rol | Puede |
|---|---|
| Administrador | Todo, en todos los negocios |
| Edición | Contenidos, proyectos y actividades de sus negocios (sin informes) |
| Consulta | Ver sus negocios e informes |

"Puede aprobar" se marca por negocio.

## Límites de esta primera versión
- El respaldo (Usuarios → Descargar respaldo) descarga los datos; no hay botón para restaurarlos.
- Las observaciones de un informe no se guardan: imprime o guarda el PDF al terminar.
- No se suben archivos; se guardan enlaces (Drive, Canva, etc.).
- Proyectos, actividades y negocios no se eliminan desde la página; un negocio se puede poner en pausa.
