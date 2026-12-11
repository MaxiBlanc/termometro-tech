# Guía: n8n, token de GitHub y clave de Gemini

Esta guía deja n8n listo para ejecutar los workflows de Termómetro Tech.

**Regla de oro:** el token de GitHub y la clave de Gemini se cargan **solo** en las credenciales de n8n, que las guarda cifradas en su volumen de Docker. Nunca van en el repo, en un `.env` ni en el código.

---

## 1. Levantar n8n

Requisitos: Docker Desktop.

```bash
cd n8n
cp .env.example .env
```

Editá `n8n/.env`:

| Variable | Qué poner |
|---|---|
| `TERMOMETRO_REPO` | Tu repo, formato `usuario/termometro-tech` |
| `TERMOMETRO_RAMA` | `main` |
| `TERMOMETRO_MODELO_GEMINI` | `gemini-3.5-flash-lite` (o el modelo que prefieras) |
| `ZONA_HORARIA` | Tu zona; define la hora a la que corre el workflow |
| `N8N_VOLUMEN` | Ver abajo |

Después:

```bash
docker compose up -d
```

Abrí <http://localhost:5678>. La primera vez n8n te pide crear el usuario dueño de la instancia.

### Si ya tenés n8n corriendo en Docker

Podés reutilizar sus datos (workflows y credenciales) en vez de empezar de cero:

1. Buscá el nombre de su volumen: `docker volume ls` (suele ser algo como `n8n_n8n_data`).
2. Ponelo en `N8N_VOLUMEN` dentro de `n8n/.env`.
3. Frená el n8n anterior **desde la carpeta de su docker-compose**:
   ```bash
   docker compose down
   ```
   ⚠ **Nunca** uses `docker compose down -v`: la `-v` borra el volumen, con todos tus workflows y credenciales.
4. Levantá el de este repo con `docker compose up -d`.

Al arrancar puede aparecer un aviso de que el volumen "fue creado por otro proyecto". Es esperable: el volumen se usa igual.

Los dos no pueden correr a la vez porque usan el mismo puerto (5678) y el mismo nombre de contenedor.

### Que n8n arranque solo

En Docker Desktop: **Settings → General → Start Docker Desktop when you sign in to your computer**.

Con eso y `restart: unless-stopped`, n8n arranca solo al prender la compu. Si el viernes la compu estuvo apagada, el workflow semanal recupera la ejecución perdida apenas n8n arranca.

### Por qué `N8N_BLOCK_ENV_ACCESS_IN_NODE=false`

n8n bloquea por defecto el acceso a variables de entorno desde los workflows. Lo habilitamos para que el workflow lea `TERMOMETRO_REPO`, `TERMOMETRO_RAMA` y `TERMOMETRO_MODELO_GEMINI`: así el workflow exportado no tiene tu usuario escrito adentro y cualquiera puede importarlo.

Es seguro porque la instancia es local y su entorno **no tiene secretos**. Por eso mismo, nunca pongas claves en esas variables.

---

## 2. Token de GitHub (fine-grained, permisos mínimos)

n8n necesita el token para dos cosas:

- **Escribir en tu repo:** leer `data/` y subir el commit semanal.
- **Leer datos públicos de otros repos** (estrellas, issues, releases): todo token incluye lectura de repos públicos, así que no hay que pedir nada extra. Además, con token el límite sube de 60 a 5.000 consultas por hora.

Usamos un token **fine-grained**, que se limita a un solo repo y a un solo permiso. Si se filtra, el daño posible es mínimo.

### Pasos

1. En GitHub: foto de perfil (arriba a la derecha) → **Settings**.
2. Barra izquierda, al final: **Developer settings**.
3. **Personal access tokens → Fine-grained tokens → Generate new token**.
4. Completá:
   - **Token name:** `n8n Termómetro Tech`
   - **Expiration:** elegí **1 año** (el valor por defecto es 30 días). Anotá la fecha en tu calendario: cuando vence, el workflow empieza a fallar.
   - **Resource owner:** tu usuario.
   - **Repository access:** **Only select repositories** → elegí solo `termometro-tech`.
5. En **Permissions**, el token arranca **sin ningún permiso** ("No repository permissions added yet"):
   - Tocá **+ Add permissions**, buscá **Contents** y poné el acceso en **Read and write**. Alcanza para leer archivos y crear el commit (tree, commit y actualizar la rama).
   - **Metadata: Read-only** se agrega solo y figura como *Required*: GitHub lo exige.
   - No agregues nada más.

   > Si te olvidás de este paso, el token igual puede **leer** (todo token lee repos públicos), pero al subir el commit n8n falla con `403 Resource not accessible by personal access token`.
6. **Generate token** y copialo. GitHub lo muestra **una sola vez**.

> La documentación de n8n sugiere tokens "classic", pero esos dan acceso a **todos** tus repos. El fine-grained alcanza para lo que hacemos y es más seguro.

### Si el token se filtra

Entrá a la misma pantalla, borralo (**Delete**), generá uno nuevo y actualizá la credencial en n8n. Nada más depende de él.

---

## 3. Clave de Gemini (nivel gratuito)

1. Entrá a <https://aistudio.google.com/apikey> con tu cuenta de Google.
2. **Create API key** → **Create API key in new project**. La primera vez tenés que aceptar los términos.
3. Si te ofrece restringir la clave, elegí **solo la Gemini API**. Desde 2026 Google rechaza claves nuevas sin restringir.
4. Copiá la clave.

Para tener en cuenta:

- **Límites:** cambian según el modelo y se ven en <https://aistudio.google.com/rate-limit>. Con una consulta por semana no hay riesgo de pasarse.
- **Privacidad:** en el nivel gratuito, Google puede usar el contenido para mejorar sus productos. Acá solo mandamos datos públicos (descargas y estrellas), así que no es un problema. Igual, no mandes nada privado por esa clave.

---

## 4. Cargar las credenciales en n8n

En n8n: **Overview → Credentials → Create credential** (o el botón **+** de la barra lateral).

### GitHub

- Tipo: **GitHub API**
- **Name:** `GitHub - Termómetro Tech`
- **GitHub Server:** dejalo como está (`https://api.github.com`).
- **User:** tu usuario de GitHub.
- **Access Token:** el token del paso 2.
- **Save**. n8n prueba la conexión al guardar.

### Gemini

- Tipo: **Google Gemini(PaLM) Api**
- **Name:** `Gemini - Termómetro Tech`
- **Host:** dejalo como está (`https://generativelanguage.googleapis.com`).
- **API Key:** la clave del paso 3.
- **Save**.

### Al importar los workflows

Los JSON de `n8n/workflows/` **no contienen tus credenciales**, solo una referencia por nombre. Después de importarlos, abrí cada nodo marcado en rojo y elegí la credencial correspondiente en el desplegable.
