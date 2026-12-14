# La Cueva del Tintal - Frontend React (GA7-220501096-AA4-EV03)

Frontend en **React JS** del módulo de productos del *Sistema de Información para Bar y Servicios de Licor "La Cueva del Tintal"*.
Consume la API REST del backend Spring Boot ([LaCuevaDelTintalSpring](https://github.com/GeimarAriasA/LaCuevaDelTintalSpring)).

**Programa:** Tecnólogo en Análisis y Desarrollo de Software - SENA (3134707)
**Grupo 4:** John Alexander Toro Ramírez, Natty Geimar Arias, Juliana Restrepo Patiño

## Tecnologías
- React 19 (componentes funcionales y hooks `useState`, `useEffect`, `useCallback`)
- Vite 8 (servidor de desarrollo y compilación)
- Vitest (pruebas de las validaciones) y Oxlint (estándares de código)
- API REST de Spring Boot + MySQL (`cueva_tintal`)

## Historias de usuario implementadas
| HU | Funcionalidad en el frontend |
|----|------------------------------|
| HU-001 Registrar productos | Formulario `ProductForm` con validaciones; rechaza nombres repetidos |
| HU-002 Consultar productos | `SearchBar` (nombre o categoría) y `CategoryFilter` en tiempo real |
| HU-003 Actualizar productos | Botón **Editar** abre `ProductForm` con los datos del producto |
| HU-004 Desactivar productos | Botón **Desactivar/Activar**; `Badge` muestra el estado |
| HU-005 Consultar inventario | Vista **Inventario** con `InventoryTable` |
| HU-006 Actualizar existencias | `MovementForm`: entradas, salidas e historial; no permite existencias negativas |
| HU-007 Alertas de inventario | `StockAlert`, `MetricsCard` y filtro de stock bajo |

## Estructura y componentes
```
src/
├── App.jsx                  Componente principal: estado compartido y ventanas
├── main.jsx                 Punto de entrada
├── index.css                Estilos (diseño adaptable)
├── componentes/
│   ├── ui/                  Kit reutilizable: Button, Input, Modal, Badge
│   ├── Navbar.jsx           Barra superior y cambio de vista
│   ├── MetricsCard.jsx      Indicadores del inventario
│   ├── SearchBar.jsx        Buscador en tiempo real
│   ├── CategoryFilter.jsx   Filtro por categoría
│   ├── ProductGrid.jsx      Cuadrícula de productos
│   ├── ProductCard.jsx      Ficha de producto con acciones
│   ├── ProductForm.jsx      Registrar / editar producto
│   ├── MovementForm.jsx     Entradas, salidas e historial
│   ├── InventoryTable.jsx   Tabla de existencias
│   └── StockAlert.jsx       Alerta de stock bajo
├── hooks/useProductos.js    Hook que carga productos y categorías
├── servicios/api.js         Llamadas a la API REST (fetch)
└── utilidades/              Validaciones, formato de precios/fechas y pruebas
```
Los nombres de los componentes corresponden al catálogo definido en la evidencia GA7-220501096-AA4-EV02.

## Estándares de codificación
- Componentes en PascalCase, un componente por archivo; funciones y variables en camelCase; constantes en MAYÚSCULAS.
- Comentarios JSDoc en cada componente y función.
- Las llamadas HTTP están aisladas en `servicios/api.js`.
- `npm run lint` (Oxlint) sin advertencias.

## Cómo ejecutar
1. Inicie el backend **LaCuevaDelTintalSpring** (puerto 8080) con MySQL encendido.
2. Instale [Node.js](https://nodejs.org) 20 o superior.
3. En esta carpeta ejecute:
   ```
   npm install
   npm run dev
   ```
4. Abra `http://localhost:5173/`. Vite envía las peticiones `/api` al backend.

Otros comandos: `npm test` (8 pruebas de validación), `npm run lint`, `npm run build`.

## API REST usada
| Método | Ruta | Uso |
|--------|------|-----|
| GET | `/api/productos` | Listar productos |
| POST | `/api/productos` | Registrar producto |
| PUT | `/api/productos/{id}` | Actualizar / desactivar |
| DELETE | `/api/productos/{id}` | Eliminar |
| GET / POST | `/api/productos/{id}/movimientos` | Historial y registro de entradas/salidas |
| GET | `/api/categorias` | Listar categorías |
