# Termómetro Tech

Popularidad y evolución de tecnologías de programación (frameworks, librerías y herramientas), actualizada automáticamente cada semana con **n8n**.

> 🚧 En construcción. Este README se completa a medida que avanza el proyecto.

## Qué resuelve

Elegir una tecnología suele basarse en impresiones. Termómetro Tech junta en un solo lugar datos públicos y comparables:

- **Adopción:** descargas semanales en npm.
- **Comunidad y salud del proyecto:** estrellas, forks, issues y PRs abiertos, último release y actividad reciente en GitHub.
- **Tendencia:** variaciones semanales y mensuales, y qué tecnologías más crecieron o cayeron.
- **Contexto:** un resumen semanal en español generado con IA (Google Gemini).

## Arquitectura (sin servidor ni base de datos)

```
APIs (npm + GitHub + Gemini) → n8n (Docker, semanal) → JSON en data/ (commit en GitHub) → GitHub Actions → GitHub Pages
```

- La web es estática y lee los JSON de `data/`.
- n8n corre en Docker en una compu personal. Cada semana consulta las APIs, calcula los datos, pide el resumen a Gemini y sube todo en **un solo commit** por la API de GitHub.
- Cada commit dispara GitHub Actions, que **valida los datos**, compila la web y la publica.
- Los secretos (token de GitHub y clave de Gemini) viven solo en las credenciales de n8n, nunca en el repo.

## Estructura

```
data/            Datos: los genera n8n (salvo tecnologias.json, que se edita a mano)
n8n/             docker-compose y workflows exportados
web/             Sitio (Vite + React + TypeScript)
scripts/         Validador de los datos
docs/            Guías y capturas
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
