/**
 * Límite de tamaño por envío: viene del hosting (Vercel limita el cuerpo de la petición a ~4.5 MB),
 * no del motor. Se deja un margen para los campos del formulario.
 */
export const LIMITE_ENVIO_BYTES = 4.4 * 1024 * 1024;
export const LIMITE_ENVIO_TEXTO = "4.4 MB";
