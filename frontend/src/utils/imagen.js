// Valida una foto elegida por la persona y la reduce (máx. 360 px, JPG) para que ocupe poco espacio al guardarla
export function reducirImagen(archivo, maximo = 360) {
  return new Promise((resolver, rechazar) => {
    if (!archivo.type.startsWith('image/')) { rechazar(new Error('El archivo debe ser una imagen (JPG, PNG o WEBP).')); return }
    if (archivo.size > 5 * 1024 * 1024) { rechazar(new Error('La imagen pesa más de 5 MB. Elegí una más liviana.')); return }
    const url = URL.createObjectURL(archivo)
    const img = new Image()
    img.onload = () => {
      const k = Math.min(1, maximo / Math.max(img.width, img.height))
      const lienzo = document.createElement('canvas')
      lienzo.width = Math.round(img.width * k)
      lienzo.height = Math.round(img.height * k)
      lienzo.getContext('2d').drawImage(img, 0, 0, lienzo.width, lienzo.height)
      URL.revokeObjectURL(url)
      resolver(lienzo.toDataURL('image/jpeg', 0.75))
    }
    img.onerror = () => { URL.revokeObjectURL(url); rechazar(new Error('No se pudo leer la imagen. Probá con otro archivo.')) }
    img.src = url
  })
}
