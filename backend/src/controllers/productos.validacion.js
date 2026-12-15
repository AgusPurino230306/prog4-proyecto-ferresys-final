// Reglas de un producto válido. Son las mismas del formulario "Nuevo producto" del frontend:
// el servidor las vuelve a revisar porque cualquiera puede mandar pedidos sin pasar por la interfaz.
export const CATEGORIAS = [
  'Herramientas manuales', 'Herramientas eléctricas', 'Fijaciones', 'Pinturas', 'Plomería',
  'Electricidad', 'Adhesivos', 'Seguridad', 'Jardín', 'Cerrajería',
];

const esTexto = (v, minimo) => typeof v === 'string' && v.trim().length >= minimo;
const esEnteroNoNegativo = (v) => Number.isInteger(v) && v >= 0;
const esPositivo = (v) => typeof v === 'number' && Number.isFinite(v) && v > 0;

// Revisa el cuerpo de un POST o PUT. Devuelve { errores, producto }:
// - errores: { campo: 'mensaje' } (vacío si todo está bien)
// - producto: los datos ya limpios (sin espacios de más y solo con los campos conocidos)
export function validarProducto(cuerpo, { conCodigo }) {
  const b = cuerpo ?? {};
  const errores = {};

  if (conCodigo && !(typeof b.codigo === 'string' && /^[A-Z]{3}-\d{3}$/.test(b.codigo))) {
    errores.codigo = 'El código debe tener 3 letras mayúsculas, guion y 3 números. Ej: TOR-001.';
  }
  if (!esTexto(b.nombre, 3)) errores.nombre = 'El nombre es obligatorio (mínimo 3 letras).';
  if (!CATEGORIAS.includes(b.categoria)) errores.categoria = 'La categoría debe ser una de: ' + CATEGORIAS.join(', ') + '.';
  if (!esTexto(b.marca, 2)) errores.marca = 'La marca es obligatoria.';
  if (!esTexto(b.proveedor, 2)) errores.proveedor = 'El proveedor es obligatorio.';
  if (!esEnteroNoNegativo(b.stock)) errores.stock = 'El stock debe ser un número entero, 0 o más.';
  if (!esEnteroNoNegativo(b.minimo)) errores.minimo = 'El stock mínimo debe ser un número entero, 0 o más.';
  if (!esPositivo(b.costo)) errores.costo = 'El costo debe ser un número mayor a 0.';
  if (!esPositivo(b.precio)) errores.precio = 'El precio debe ser un número mayor a 0.';
  else if (esPositivo(b.costo) && b.precio < b.costo) errores.precio = 'El precio no puede ser menor al costo.';

  // Campos opcionales: si vienen, tienen que tener el formato correcto
  if (b.ingreso !== undefined && b.ingreso !== '' && !(typeof b.ingreso === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(b.ingreso))) {
    errores.ingreso = 'La fecha de ingreso debe tener el formato AAAA-MM-DD.';
  }
  if (b.emailProveedor !== undefined && b.emailProveedor !== '' && !(typeof b.emailProveedor === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.emailProveedor))) {
    errores.emailProveedor = 'El email del proveedor no es válido.';
  }
  if (b.imagen !== undefined && b.imagen !== null && b.imagen !== '' &&
      !(typeof b.imagen === 'string' && (b.imagen.startsWith('data:image/') || b.imagen.startsWith('img/')))) {
    errores.imagen = 'La imagen debe ser una foto (data:image/...) o una ruta que empiece con img/.';
  }

  const producto = {
    nombre: b.nombre?.trim(),
    categoria: b.categoria,
    stock: b.stock,
    minimo: b.minimo,
    costo: b.costo,
    precio: b.precio,
    marca: b.marca?.trim(),
    proveedor: b.proveedor?.trim(),
    actualizado: new Date().toLocaleDateString('sv-SE'), // fecha de hoy, AAAA-MM-DD
  };
  if (b.ingreso) producto.ingreso = b.ingreso;
  if (b.emailProveedor) producto.emailProveedor = b.emailProveedor.trim();
  if (b.imagen) producto.imagen = b.imagen;

  return { errores, producto };
}
