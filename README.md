# Termómetro Tech

Popularidad y evolución de 36 tecnologías web (frameworks, librerías y herramientas), con datos de npm y GitHub que **n8n** actualiza solo cada semana.

**Ver la web: https://maxiblanc.github.io/termometro-tech/**

[![Publicar web](https://github.com/MaxiBlanc/termometro-tech/actions/workflows/publicar.yml/badge.svg)](https://github.com/MaxiBlanc/termometro-tech/actions/workflows/publicar.yml)

![Inicio: cada tecnología pintada según cuánto variaron sus descargas en el último mes](docs/capturas/inicio.png)

## Qué resuelve

Elegir una tecnología suele basarse en impresiones. Termómetro Tech junta en un solo lugar datos públicos y comparables:

- **Adopción:** descargas semanales en npm.
- **Tendencia:** variación semanal y mensual, y qué tecnologías más crecieron o cayeron.
- **Salud del proyecto:** actividad reciente, versiones, issues y PRs abiertos, estrellas y forks en GitHub.
- **Contexto:** un resumen semanal en español escrito con IA (Google Gemini).

| Comparador (modo oscuro) | Ficha de una tecnología |
|---|---|
| ![Comparador con cuatro tecnologías en base 100](docs/capturas/comparar-oscuro.png) | ![Ficha de Hono con historial y salud del proyecto](docs/capturas/ficha.png) |

## Arquitectura

No hay servidor ni base de datos: los datos son archivos JSON versionados en este repo.

```mermaid
flowchart TB
  subgraph APIs
    npm[npm<br/>descargas y versión]
    gh[GitHub<br/>estrellas y actividad]
    gem[Gemini<br/>resumen en texto]
  end
  subgraph PC[PC personal, en Docker]
    n8n[n8n<br/>viernes 12:00]
  end
  subgraph Repo[Repositorio en GitHub]
    data[(data/*.json)]
    act[GitHub Actions<br/>valida y compila]
  end
  pages[GitHub Pages]
  web[Navegador]

  npm --> n8n
  gh --> n8n
  n8n <--> gem
  n8n -- un commit por semana --> data
  data -- push --> act
  act --> pages
  pages --> web
```

- **n8n** consulta las APIs, calcula las variaciones, pide el resumen a Gemini y sube todo en **un solo commit**.
- **GitHub Actions** valida los datos antes de publicar. Si vienen rotos, queda en línea la versión anterior.
- **La web** es estática: descarga los JSON y arma las páginas en el navegador.
- **Los secretos** (token de GitHub y clave de Gemini) viven solo en las credenciales de n8n, nunca en el repo.

### Tecnologías

React, TypeScript, Vite, React Router, Recharts, zod y CSS Modules. n8n en Docker para la automatización, y GitHub Actions y Pages para publicar.

### Decisiones de diseño

| Decisión | Por qué |
|---|---|
| JSON en el repo en vez de base de datos | Los datos cambian una vez por semana y son chicos. Es gratis, no hay nada que mantener y cada semana queda en el historial de git. |
| Esquemas de zod como única definición | De ahí salen los tipos, el validador de Actions y el control de la web: no pueden desincronizarse. |
| Recalcular 52 semanas en cada ejecución | La misma lógica completa semanas perdidas, carga tecnologías nuevas y toma correcciones de npm. |
| Comparador en base 100 en vez de dos ejes | Dos ejes permiten "acomodar" las curvas para que digan cualquier cosa. |

### Límites conocidos

- Las descargas de npm incluyen instalaciones automáticas: miden adopción, no popularidad.
- GitHub no se consulta hacia atrás, así que el historial de estrellas empieza el 11/12/2026.
- GitHub Pages no conoce las rutas de React: al entrar directo a una página interna responde 404 con la app adentro. Se ve bien, pero los buscadores pueden no indexarla.

## Estructura

```
.github/workflows/   Publicación en GitHub Pages
data/                Datos: los genera n8n (salvo tecnologias.json, que se edita a mano)
docs/                Guía de credenciales y capturas
n8n/                 docker-compose y workflows exportados
scripts/             Validador de datos y exportador de workflows
web/                 Sitio (Vite + React + TypeScript)
```

## Datos

Los esquemas de todos los JSON están en [`web/src/datos/esquemas.ts`](web/src/datos/esquemas.ts) (zod). De ahí salen los tipos de TypeScript y el validador.

Convenciones:

- Una **semana** se identifica por la fecha de su **viernes** y mide los 7 días cerrados anteriores (viernes a jueves, UTC).
- `null` significa "sin dato", nunca cero.
- Las variaciones son proporciones: `0.052` = +5,2 %.

Para validar los datos a mano:

```bash
npm install
npm run validar
```

## Cómo correrlo

### La web

Necesitás Node 22.22 o más nuevo.

```bash
npm install
npm run dev        # http://localhost:5173, con los datos de data/
npm run build      # genera dist/ (incluye data/ y 404.html para GitHub Pages)
npm run typecheck
```

En desarrollo, Vite sirve `data/` en `/data/`; al compilar la copia a `dist/data/`. La web valida cada JSON con los mismos esquemas de zod antes de mostrarlo.

### Publicación (GitHub Actions + GitHub Pages)

El workflow [`.github/workflows/publicar.yml`](.github/workflows/publicar.yml) corre en cada push a `main` (incluido el commit semanal de n8n): valida los datos, revisa los tipos, compila y publica en GitHub Pages. En los pull requests solo valida y compila.

Si los datos no pasan la validación, el workflow falla y queda publicada la versión anterior, que funciona.

Para activarlo en un fork: **Settings → Pages → Build and deployment → Source: GitHub Actions**. Si el repo no se llama `termometro-tech`, cambiá `base` en [`vite.config.ts`](vite.config.ts) y el `basename` sale solo de ahí.

### n8n (la automatización)

```bash
cd n8n
cp .env.example .env    # completá TERMOMETRO_REPO y el resto
docker compose up -d    # → http://localhost:5678
```

Después creá el token de GitHub y la clave de Gemini y cargalos en n8n siguiendo la **[guía de credenciales](docs/guia-credenciales.md)**.

La versión de n8n está fijada en el `docker-compose.yml` para que una actualización no rompa el workflow sin aviso.

### Workflows

Están exportados en [`n8n/workflows/`](n8n/workflows). Para usarlos en otra instancia: en n8n, **Create workflow → ⋯ → Import from file**, importá primero los sub-workflows y después el resto, y en cada nodo con credencial elegí la tuya.

| Workflow | Qué hace |
|---|---|
| `subir-archivos-a-github` | Sub-workflow: sube varios archivos al repo en **un solo commit** (Git Data API). |
| `descargas-npm` | Sub-workflow: descargas diarias de npm, agrupando paquetes en una consulta y reintentando con espera creciente si npm limita (429). |
| `carga-inicial-del-historial` | Se ejecuta **una vez**: carga 52 semanas de descargas en `data/historial.json`. |
| `actualizacion-semanal` | **Viernes 12:00**: npm + GitHub (GraphQL) + resumen de Gemini → foto de la semana, historial, rankings y resumen en un commit `Datos semana AAAA-MM-DD`. |

#### Cómo funciona la actualización semanal

![Workflow semanal en n8n: revisa si falta la semana, consulta npm y GitHub, calcula, pide el resumen a Gemini y sube los datos](docs/capturas/n8n.png)

- **Semana:** se identifica por su viernes y mide los 7 días cerrados anteriores (viernes a jueves, UTC).
- **Compu apagada:** el disparador tiene *If Execution Is Missed → Run the Most Recent Missed Execution*, así que corre apenas n8n arranca. Si pasaron varias semanas, el historial se completa solo (las descargas se recalculan para las últimas 52 semanas).
- **Sin duplicados:** primero se fija si `data/semanas/<viernes>.json` ya existe. Si existe, termina sin hacer nada, así que ejecutarlo a mano dos veces es seguro.
- **Errores parciales:** si npm, GitHub o Gemini fallan para una tecnología, sigue con las demás y lo anota en `errores` dentro de la foto de la semana. Si Gemini falla, la web simplemente no muestra el resumen.
- **Datos de npm incompletos:** si npm todavía no publicó el jueves para la mayoría de los paquetes, el workflow se detiene sin subir nada (volvé a ejecutarlo más tarde).
- **Agregar una tecnología:** en la próxima ejecución se le cargan las descargas de las últimas 52 semanas; las estrellas arrancan ese día.

Para cambiar el día u horario, editá el nodo **Cada viernes**. El día de corte de las semanas (viernes) es parte del formato de los datos: cambiarlo requiere ajustar también los esquemas.

Si modificás un workflow en n8n, actualizá la copia del repo con:

```bash
npm run exportar-workflows
```

## Cómo agregar o quitar una tecnología

Editá solo [`data/tecnologias.json`](data/tecnologias.json):

```json
{ "id": "react", "nombre": "React", "categoria": "frontend",
  "npm": "react", "github": "react/react",
  "descripcion": "Librería para construir interfaces a partir de componentes." }
```

- `id`: minúsculas y guiones. Se usa en las URLs.
- `categoria`: tiene que existir en la lista `categorias`.
- `github`: el nombre **actual** del repo (algunos se mudaron; por ejemplo, `facebook/react` ahora es `react/react`).

Corré `npm run validar` para confirmar que el archivo quedó bien. El próximo workflow semanal la incluye sola.
