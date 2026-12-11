import { auth } from '../firebase'
import { ROLES } from '../models/usuario'
import { crearPaquete, listarTodos } from './paquetesService'
import { obtenerUsuario } from './usuariosService'

const PAQUETES_INICIALES = [
  {
    titulo: 'Machu Picchu Clásico',
    destino: 'Cusco',
    categoria: 'cultural',
    duracionDias: 4,
    precio: 1450,
    descripcion:
      'Recorre la capital histórica del Imperio Inca, explora el Valle Sagrado y maravíllate en la ciudadela de Machu Picchu con guía especializado, traslados y boletos incluidos.',
    itinerario: [
      'Recepción en Cusco, traslado al hotel y city tour por Qorikancha y Sacsayhuamán.',
      'Excursión por el Valle Sagrado: Pisac, almuerzo buffet en Urubamba, Ollantaytambo y tren a Aguas Calientes.',
      'Ascenso temprano a Machu Picchu, visita guiada por la ciudadela y retorno en tren a Cusco.',
      'Mañana libre para recorrer el barrio de San Blas y traslado al aeropuerto.',
    ],
    imagenUrl: '/img/paquetes/machu-picchu.svg',
    activo: true,
  },
  {
    titulo: 'Valle Sagrado Express',
    destino: 'Cusco',
    categoria: 'cultural',
    duracionDias: 2,
    precio: 520,
    descripcion:
      'Una escapada cultural por los pueblos tradicionales, andenes agrícolas y fortalezas incas más emblemáticas del Valle Sagrado de los Incas.',
    itinerario: [
      'Salida hacia Chinchero, terrazas circulares de Moray y salineras de Maras; noche en Urubamba.',
      'Visita al mercado artesanal de Pisac, complejo arqueológico de Ollantaytambo y retorno a Cusco.',
    ],
    imagenUrl: '/img/paquetes/valle-sagrado.svg',
    activo: true,
  },
  {
    titulo: 'Montaña de 7 Colores',
    destino: 'Cusco',
    categoria: 'aventura',
    duracionDias: 1,
    precio: 160,
    descripcion:
      'Desafía la cordillera del Vilcanota en una caminata de altura hacia Vinicunca, rodeado de paisajes andinos, alpacas y vistas al nevado Ausangate.',
    itinerario: [
      'Recojo de madrugada, desayuno en Cusipata, caminata guiada hasta el mirador de Vinicunca (5 036 m s. n. m.), almuerzo andino y retorno a Cusco por la tarde.',
    ],
    imagenUrl: '/img/paquetes/montana-7-colores.svg',
    activo: true,
  },
  {
    titulo: 'Laguna Humantay',
    destino: 'Cusco',
    categoria: 'naturaleza',
    duracionDias: 1,
    precio: 140,
    descripcion:
      'Descubre las aguas turquesas de la laguna glaciar Humantay al pie del nevado Salkantay en una jornada rodeada de naturaleza pura.',
    itinerario: [
      'Partida hacia Mollepata, desayuno campestre, ascenso a la laguna Humantay (4 200 m s. n. m.), tiempo para fotografías, almuerzo en Soraypampa y regreso a Cusco.',
    ],
    imagenUrl: '/img/paquetes/laguna-humantay.svg',
    activo: true,
  },
  {
    titulo: 'Choquequirao Trek',
    destino: 'Apurímac',
    categoria: 'aventura',
    duracionDias: 4,
    precio: 1200,
    descripcion:
      'Expedición de trekking por el imponente cañón del Apurímac rumbo a Choquequirao, la hermana sagrada de Machu Picchu, ideal para amantes de la aventura.',
    itinerario: [
      'Traslado de Cusco a Cachora y caminata de descenso hacia el río Apurímac hasta el campamento de Santa Rosa.',
      'Ascenso exigente por Marampata hasta arribar al complejo arqueológico de Choquequirao.',
      'Exploración guiada por los sectores ceremoniales y terrazas de Choquequirao; retorno a Chiquisca.',
      'Último ascenso hacia Capuliyoc, almuerzo de despedida y retorno en transporte privado.',
    ],
    imagenUrl: '/img/paquetes/choquequirao.svg',
    activo: true,
  },
  {
    titulo: 'Cañón del Colca',
    destino: 'Arequipa',
    categoria: 'naturaleza',
    duracionDias: 3,
    precio: 780,
    descripcion:
      'Conoce uno de los cañones más profundos del mundo, observa el vuelo del cóndor andino, disfruta aguas termales y pueblos tradicionales arequipeños.',
    itinerario: [
      'Salida desde Arequipa pasando por Pampa Cañahuas, reserva de vicuñas y llegada a Chivay con visita a baños termales.',
      'Mirador Cruz del Cóndor para avistamiento de cóndores, recorrido por miradores y pueblos de Yanque y Maca.',
      'Mañana tranquila en el valle, visita al mirador de los volcanes en Patapampa y retorno a Arequipa.',
    ],
    imagenUrl: '/img/paquetes/canon-colca.svg',
    activo: true,
  },
]

/**
 * Carga en Firestore los 6 paquetes iniciales definidos en `spec.md`.
 * Ejecutable únicamente por usuarios con rol `admin`.
 */
export async function cargarPaquetesIniciales() {
  const usuarioActual = auth.currentUser
  if (!usuarioActual) {
    throw new Error(
      'Debes iniciar sesión como administrador para cargar los paquetes iniciales.',
    )
  }

  const perfil = await obtenerUsuario(usuarioActual.uid)
  if (!perfil || perfil.rol !== ROLES.ADMIN) {
    throw new Error(
      'Solo un administrador puede ejecutar la carga inicial de paquetes.',
    )
  }

  const existentes = await listarTodos()
  const titulosExistentes = new Set(
    existentes.map((paquete) => paquete.titulo.trim().toLowerCase()),
  )

  let insertados = 0
  let omitidos = 0

  for (const paqueteInicial of PAQUETES_INICIALES) {
    const clave = paqueteInicial.titulo.trim().toLowerCase()
    if (titulosExistentes.has(clave)) {
      omitidos += 1
      continue
    }

    await crearPaquete(paqueteInicial)
    titulosExistentes.add(clave)
    insertados += 1
  }

  return {
    insertados,
    omitidos,
    total: PAQUETES_INICIALES.length,
  }
}
