import fs from 'node:fs';
import path from 'node:path';
import { rankear, tieneDato } from '../src/logic/calculo.js';
import { etiqueta } from '../src/logic/compas.js';
import { PAGINAS, descripcionPerfil, tituloPerfil } from '../src/logic/metaPerfil.js';

const SITIO = 'https://uy12ejes.vercel.app';
const raiz = path.resolve(import.meta.dirname, '..');
const leerJson = (archivo) => JSON.parse(fs.readFileSync(path.join(raiz, archivo), 'utf8'));

const perfiles = leerJson('src/data/perfiles.json');
const ejes = leerJson('src/data/ejes.json');
const notas = Object.fromEntries(
  ['partidos', 'referentes', 'ideologias', 'legisladores']
    .flatMap((nombre) => Object.entries(leerJson(`auditoria/${nombre}.json`).perfiles))
    .map(([id, datos]) => [id, datos.nota]),
);
const partidos = perfiles.filter((p) => p.tipo === 'partido');
const referentes = perfiles.filter((p) => p.tipo === 'referente');
const TIPO = { partido: 'Partido', referente: 'Personalidad', ideologia: 'Ideología' };

function escapar(texto) {
  return String(texto).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function cambiarMeta(html, clave, valor) {
  return html.replace(new RegExp(`(<meta (?:property|name)="${clave}" content=")[^"]*(")`), `$1${escapar(valor)}$2`);
}

function enlace(fila) {
  return `<li><a href="/perfil/${fila.perfil.id}">${escapar(fila.perfil.nombre)}</a> (${fila.porcentaje} %): ${escapar(fila.perfil.descripcion)}</li>`;
}

function contenido(perfil, textoEtiqueta) {
  const filasEjes = ejes.map((eje) => {
    const valor = perfil.vector[eje.id];
    const posicion = tieneDato(valor) ? `${Math.round(valor)} de 100` : 'sin posición';
    return `<li><strong>${escapar(eje.nombre)}</strong>: ${posicion} (0 = ${escapar(eje.poloA)}, 100 = ${escapar(eje.poloB)})</li>`;
  }).join('');
  const cercanos = rankear(perfil.vector, referentes.filter((p) => p.id !== perfil.id)).slice(0, 3).map(enlace).join('');
  const partido = rankear(perfil.vector, partidos.filter((p) => p.id !== perfil.id))[0];
  const nota = notas[perfil.id];
  return [
    '<main class="contenedor"><section class="resultado perfil">',
    `<p class="sobretitulo">${TIPO[perfil.tipo]}</p>`,
    `<h1>${escapar(perfil.nombre)}</h1>`,
    `<p class="tarjeta-region">${escapar(textoEtiqueta)}</p>`,
    `<p class="bajada">${escapar(perfil.descripcion)}</p>`,
    `<h2>Sus 12 ejes</h2><ul>${filasEjes}</ul>`,
    `<h2>Personalidades más cercanas</h2><ol>${cercanos}</ol>`,
    `<h3>Partido más cercano</h3><ol>${enlace(partido)}</ol>`,
    nota ? `<h2>De dónde sale esta ubicación</h2><p class="nota">${escapar(nota)}</p>` : '',
    '<p><a href="/test">Hacer el test</a> · <a href="/">Volver al inicio</a></p>',
    '</section></main>',
  ].join('');
}

const base = fs.readFileSync(path.join(raiz, 'dist/index.html'), 'utf8');
const carpeta = path.join(raiz, 'dist/perfil');
fs.mkdirSync(carpeta, { recursive: true });

function armar(ruta, titulo, descripcion, cuerpo) {
  const url = `${SITIO}${ruta}`;
  const cambios = {
    description: descripcion,
    'og:url': url,
    'og:title': titulo,
    'og:description': descripcion,
    'og:image:alt': titulo,
  };
  const html = Object.entries(cambios)
    .reduce((texto, [clave, valor]) => cambiarMeta(texto, clave, valor), base)
    .replace(/<title>[^<]*<\/title>/, `<title>${escapar(titulo)}</title>`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
    .replace('<div id="root"></div>', `<div id="root">${cuerpo}</div>`);
  fs.writeFileSync(path.join(raiz, 'dist', `${ruta.slice(1)}.html`), html);
}

for (const perfil of perfiles) {
  const textoEtiqueta = etiqueta(perfil.vector, ejes);
  armar(`/perfil/${perfil.id}`, tituloPerfil(perfil), descripcionPerfil(perfil, textoEtiqueta), contenido(perfil, textoEtiqueta));
}

function listado(lista) {
  return `<ul>${lista.map((p) => `<li><a href="/perfil/${p.id}">${escapar(p.nombre)}</a>: ${escapar(etiqueta(p.vector, ejes))}. ${escapar(p.descripcion)}</li>`).join('')}</ul>`;
}

const SECCIONES = {
  personalidades: { titulo: `${referentes.length} referentes de la política uruguaya`, lista: referentes },
  ideologias: { titulo: 'Ideologías por espectro', lista: perfiles.filter((p) => p.tipo === 'ideologia') },
  partidos: { titulo: 'Los partidos con bancas en Diputados', lista: [...partidos].sort((a, b) => b.bancas - a.bancas) },
};

for (const [clave, seccion] of Object.entries(SECCIONES)) {
  const cuerpo = [
    '<main class="contenedor pagina">',
    `<h1>${escapar(seccion.titulo)}</h1>`,
    `<p class="bajada">${escapar(PAGINAS[clave].descripcion)}</p>`,
    listado(seccion.lista),
    '<p><a href="/test">Hacer el test</a> · <a href="/">Volver al inicio</a></p>',
    '</main>',
  ].join('');
  armar(`/${clave}`, PAGINAS[clave].titulo, PAGINAS[clave].descripcion, cuerpo);
}

fs.copyFileSync(path.join(raiz, 'dist/index.html'), path.join(raiz, 'dist/404.html'));
console.log(`Prerender: ${perfiles.length} perfiles y ${Object.keys(SECCIONES).length} secciones`);
