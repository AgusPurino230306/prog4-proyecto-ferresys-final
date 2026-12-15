# FerreSys · Gestión ferretera (full stack)

Sistema web para una ferretería de barrio: vender rápido en el mostrador, controlar el stock y no quedarse sin artículos.
Proyecto anual: diseño (1.1) → sitio HTML/CSS/JS (3.1) → aplicación de React (4.1) → **producto full stack con API propia (5.1)**.

| | |
|---|---|
| **Integrantes** | Agustin Purino |
| **Repositorio (5.1, este)** | https://github.com/AgusPurino230306/ferresys-fullstack |
| **Repositorio de la 4.1 (React)** | https://github.com/AgusPurino230306/ferresys-react |
| **Aplicación de la 4.1 publicada** | https://ferresysreact.netlify.app/ |
| **Prototipo de Figma** | https://www.figma.com/make/pZT1V9jL7ZSubWLf1kw29h/Prototipo-de-sitio-web |

```
ferresys-fullstack/
├── frontend/   Aplicación de React + Vite (copia de la 4.1, ahora conectada a la API)
├── backend/    API REST con Node.js + Express (datos en un archivo JSON)
└── README.md
```

## Cómo ejecutarlo

```bash
git clone https://github.com/AgusPurino230306/ferresys-fullstack.git
cd ferresys-fullstack
```

Requiere [Node.js](https://nodejs.org) **20 o superior**. Durante el desarrollo tienen que estar corriendo **los dos servidores a la vez**, cada uno en su propia terminal.

**Terminal 1 — backend (API)**

```bash
cd backend
npm install
npm run dev          # http://localhost:3000  (se reinicia solo al guardar cambios)
```

Para comprobar que funciona, abrí http://localhost:3000/api/salud: tiene que mostrar `{"estado":"ok"}`.

**Terminal 2 — frontend**

```bash
cd frontend
npm install
npm run dev          # abrí la dirección que muestra la terminal (http://localhost:5173)
```

El archivo `frontend/.env` ya trae la dirección de la API:

```
VITE_API_URL=http://localhost:3000/api
```

Si la cambiás, detené y volvé a ejecutar `npm run dev` en el frontend para que Vite la lea. Para usar otra dirección solo en tu computadora, creá `frontend/.env.local` (no se sube a GitHub).

**Otros comandos**

| Dónde | Comando | Para qué |
|---|---|---|
| backend | `npm start` | Inicia la API sin reinicio automático (producción) |
| backend | `npm run reiniciar-datos` | Vuelve `productos.json` a los datos de ejemplo (antes de una demo) |
| backend | `PORT=4000 npm run dev` | Usa otro puerto (en PowerShell: `$env:PORT=4000; npm run dev`) |
| frontend | `npm run build` | Genera la versión de producción en `frontend/dist/` |

---

## 1. Planificar: diseño de la API

**Recurso principal: `productos`.** Es la entidad central del sistema: la usan el Inventario, el Punto de venta, las Alertas de stock, el Aumento de precios y el Panel. Cada producto se identifica por su **código** (por ejemplo `HEM-001`), que ya era la clave en el JSON de la 4.1.

| Campo | Tipo | Obligatorio | Regla |
|---|---|---|---|
| `codigo` | texto | sí (solo al crear) | 3 letras mayúsculas, guion y 3 números (`TOR-001`). No se repite. |
| `nombre` | texto | sí | 3 letras o más |
| `categoria` | texto | sí | Una de las 10 categorías de la ferretería |
| `marca`, `proveedor` | texto | sí | 2 letras o más |
| `stock`, `minimo` | número entero | sí | 0 o más |
| `costo`, `precio` | número | sí | Mayor a 0; el precio no puede ser menor al costo |
| `ingreso` | texto | no | Fecha `AAAA-MM-DD` |
| `emailProveedor` | texto | no | Email válido |
| `imagen` | texto | no | Foto reducida (`data:image/...`) o ruta `img/...` |
| `actualizado` | texto | — | Lo completa el servidor con la fecha del último cambio |

### Tabla de endpoints

| Método | Ruta | Qué hace | Respuesta exitosa | Errores | Pantalla / acción del usuario |
|---|---|---|---|---|---|
| `GET` | `/api/productos` | Devuelve todos los productos. Acepta filtros (ver abajo). | `200` con un array | — | Abrir Inventario, Punto de venta, Alertas, Aumento de precios y Panel |
| `GET` | `/api/productos/:codigo` | Devuelve un producto. | `200` con un objeto | `404` | Consulta puntual (pruebas, integraciones) |
| `POST` | `/api/productos` | Crea un producto. | `201` con el producto creado | `400` datos inválidos o código repetido | Nuevo producto → "Guardar producto" |
| `PUT` | `/api/productos/:codigo` | Modifica un producto (reemplaza sus datos). | `200` con el producto modificado | `400`, `404` | Inventario → **Editar** → "Guardar cambios"; tocar la miniatura para cambiar la foto |
| `DELETE` | `/api/productos/:codigo` | Elimina un producto. | `204` sin contenido | `404` | Inventario → **Eliminar** (con confirmación) |
| `PATCH` | `/api/productos/stock` | Suma o resta stock a varios productos a la vez (todo o nada). | `200` con los productos modificados | `400` sin stock suficiente, `404` | Punto de venta → **Cobrar**; Devoluciones → devolver o **anular** |
| `PATCH` | `/api/productos/precios` | Cambia el precio de varios productos a la vez. | `200` con los productos modificados | `400`, `404` | Aumento de precios → **Aplicar** / "Volver al precio anterior" |
| `GET` | `/api/salud` | Indica si el servidor está encendido. | `200` `{"estado":"ok"}` | — | Comprobar la instalación |

**Filtros y búsqueda (query string)** — se pueden combinar:

| Ejemplo | Resultado |
|---|---|
| `GET /api/productos?categoria=Pinturas` | Solo esa categoría (no distingue mayúsculas ni acentos: `plomeria` encuentra "Plomería") |
| `GET /api/productos?q=martillo` | Búsqueda por texto en código, nombre y marca |
| `GET /api/productos?bajoStock=true` | Solo los productos por debajo de su stock mínimo |
| `GET /api/productos?categoria=plomeria&bajoStock=true` | Combinados |

**Formato de los errores.** Todas las respuestas de error son JSON y tienen la misma forma:

```json
{ "error": "Producto no encontrado" }
```

Cuando falla una validación, además se indica el problema de cada campo (el formulario lo muestra debajo de cada campo):

```json
{
  "error": "Datos inválidos: El precio no puede ser menor al costo.",
  "campos": { "precio": "El precio no puede ser menor al costo." }
}
```

| Código | Cuándo |
|---|---|
| `200` / `201` / `204` | Lectura o modificación correcta / producto creado / producto eliminado |
| `400` | Datos inválidos, código repetido, stock insuficiente o cuerpo que no es JSON |
| `404` | El producto no existe o la ruta no existe |
| `413` | Datos demasiado grandes (más de 1 MB, por ejemplo una foto enorme) |
| `500` | Error inesperado del servidor (el detalle queda solo en la consola del servidor) |

### Ejemplos para probar (Thunder Client / Postman)

`POST http://localhost:3000/api/productos` con el cuerpo:

```json
{
  "codigo": "LLA-010",
  "nombre": "Llave francesa 10 pulgadas",
  "categoria": "Herramientas manuales",
  "marca": "Bahco",
  "proveedor": "Distribuidora Norte",
  "stock": 6, "minimo": 3, "costo": 9000, "precio": 13500
}
```

`PATCH http://localhost:3000/api/productos/stock` (venta de 2 martillos):

```json
{ "movimientos": [ { "codigo": "HEM-001", "cantidad": -2 } ] }
```

`PATCH http://localhost:3000/api/productos/precios`:

```json
{ "precios": { "HEM-001": 7150, "PIN-001": 67100 } }
```

---

## 2. Construir: cómo está organizado el backend

```
backend/
├── src/
│   ├── index.js                       Crea la app, registra middlewares y rutas, y escucha en PORT
│   ├── routes/
│   │   └── productos.routes.js        express.Router() con las rutas de /api/productos
│   ├── controllers/
│   │   ├── productos.controller.js    Lógica de cada operación (listar, crear, modificar...)
│   │   └── productos.validacion.js    Reglas de un producto válido (para POST y PUT)
│   ├── middlewares/
│   │   ├── registro.js                Middleware propio: hora, método, ruta, código y duración
│   │   ├── noEncontrada.js            404 en JSON para rutas inexistentes
│   │   └── errores.js                 Manejo de errores centralizado (err, req, res, next) + clase ErrorApi
│   └── data/
│       ├── productos.json             Los datos (los lee y escribe la API)
│       ├── productos.inicial.json     Copia de los datos de ejemplo
│       ├── productosArchivo.js        Lee y escribe productos.json con fs/promises
│       └── reiniciar.js               Script de "npm run reiniciar-datos"
├── .gitignore
└── package.json                       "type": "module", scripts dev y start
```

- **Módulos ES:** `"type": "module"` en el `package.json` e `import` / `export` en todo el código.
- **Puerto configurable:** `const PORT = process.env.PORT ?? 3000`.
- **Rutas y controladores separados:** las rutas solo dicen *qué función atiende cada pedido*; la lógica está en el controlador.
- **Persistencia en archivo JSON:** `productosArchivo.js` usa `readFile` y `writeFile` de `node:fs/promises`. Los cambios quedan en `productos.json` y siguen ahí al reiniciar el servidor.
  - Las modificaciones se hacen **de a una, en fila**: si llegan dos ventas al mismo tiempo, la segunda espera a que termine la primera, así no se pisan al escribir el archivo.
  - Se escribe primero un archivo temporal y después se renombra, para que `productos.json` nunca quede escrito por la mitad.
- Solo usa **Express** y **cors** (más los módulos propios de Node). No hay generadores ni librerías que armen la API.

## 3. Implementar: CRUD y validación

- Los cinco endpoints CRUD de la tabla, con `200`, `201`, `204`, `400` y `404`.
- **Validación** en `POST` y `PUT`: campos obligatorios, tipos correctos (por ejemplo, `"stock": "5"` como texto es un `400`) y reglas del negocio (precio ≥ costo, código sin repetir).
- **Extra elegido:** filtros por categoría y por stock bajo, y búsqueda por texto, con query string. Además, dos operaciones de varios productos a la vez (`/stock` y `/precios`) para que la venta y el aumento de precios también queden guardados en el servidor.
- `PATCH /stock` es **todo o nada**: si en una venta un artículo no tiene stock suficiente, no se descuenta ninguno y la venta no se registra.

## 4. Proteger: middlewares

En `index.js`, en este orden:

1. `cors()` — permite que el frontend (otro puerto u otro dominio) use la API.
2. `express.json({ limit: '1mb' })` — lee el cuerpo JSON (1 MB alcanza para una foto reducida).
3. `registrarPedido` (propio) — muestra en la consola: `[16:32:00] PUT /api/productos/LLA-010 → 200 (6 ms)`.
4. Las rutas.
5. `rutaNoEncontrada` — `404` en JSON: `{ "error": "No existe la ruta GET /api/nada" }`.
6. `manejarErrores` — recibe `(err, req, res, next)`. Los errores previstos (`ErrorApi`) responden con su código y mensaje; un JSON mal escrito responde `400`; cualquier otro error responde `500` con un mensaje genérico, sin mostrar detalles internos.

## 5. Conectar: frontend + backend

- La dirección de la API se lee de `import.meta.env.VITE_API_URL`, en un único archivo: `frontend/src/api/productos.js`.
- **Lectura:** el hook `useProductos` carga la lista con `GET /api/productos` (con "Cargando…" y mensaje de error con botón **Reintentar**).
- **Creación:** el formulario controlado "Nuevo producto" envía los datos con `POST`; la lista se actualiza sin recargar la página.
- **Edición y eliminación:** botones **Editar** y **Eliminar** en cada fila del Inventario. Eliminar pide confirmación antes de borrar.
- **Errores de la API:** se muestran tal cual llegan del servidor (por ejemplo "No hay stock suficiente de Cinta teflón 12mm (quedan 3)." al cobrar, o el error de cada campo en el formulario).
- Más detalles del frontend (componentes, estado y props): [`frontend/README.md`](frontend/README.md).

### Flujo completo de punta a punta: vender un artículo

1. La cajera abre el **Punto de venta**: React pide `GET /api/productos` y muestra los artículos con su stock real.
2. Agrega 2 martillos al carrito y toca **Cobrar (F1)**.
3. El frontend envía `PATCH /api/productos/stock` con `{ "movimientos": [{ "codigo": "HEM-001", "cantidad": -2 }] }`.
4. El backend valida, descuenta el stock y guarda `productos.json` (en la consola: `PATCH /api/productos/stock → 200`).
5. La API devuelve el producto con su stock nuevo (18 → 16); React actualiza la lista, muestra el ticket y, si el stock quedó debajo del mínimo, aparece en Alertas.
6. Si no hubiera stock suficiente, la API responde `400` con el motivo, la venta no se registra y el mensaje se ve en pantalla.

---

## Lista de control antes de entregar

- [x] Todos los endpoints responden con el código correcto, también en los errores (`400`, `404`).
- [x] Una ruta inexistente devuelve `404` en JSON.
- [x] Los cambios hechos desde la interfaz se guardan en `backend/src/data/productos.json` y siguen ahí al reiniciar el servidor.
- [x] El frontend toma la dirección de la API de `VITE_API_URL`; no está escrita en los componentes.
- [x] `node_modules` no se sube (`.gitignore` en la raíz y en `backend/`).
- [ ] Capturas de las pruebas en Thunder Client o Postman (incluidos `400` y `404`) para la presentación.

## Publicación (desafío opcional)

1. **Backend en Render:** *New → Web Service*, elegir el repositorio, *Root Directory* `backend`, *Build Command* `npm install`, *Start Command* `npm start`. Render asigna `PORT` solo.
2. **Frontend en Netlify o Vercel:** *Base directory* `frontend`, build `npm run build`, carpeta `frontend/dist`. En las variables de entorno del sitio, cargar `VITE_API_URL=https://TU-API.onrender.com/api` y volver a publicar.

> En el plan gratuito de Render el servidor se "duerme" sin uso (el primer pedido tarda) y los cambios en `productos.json` se pierden al reiniciarse. Para un producto real, el siguiente paso es guardar los datos en una base de datos.
