import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';
import { etiqueta } from '../src/logic/compas.js';
import { PAGINAS, descripcionPerfil, tituloPerfil } from '../src/logic/metaPerfil.js';

const SITIO = 'https://uy12ejes.vercel.app';
const raiz = path.resolve(import.meta.dirname, '..');
const leerJson = (archivo) => JSON.parse(fs.readFileSync(path.join(raiz, archivo), 'utf8'));

const perfiles = leerJson('src/data/perfiles.json');
const ejes = leerJson('src/data/ejes.json');

function escapar(texto) {
  return String(texto).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function cambiarMeta(html, clave, valor) {
  return html.replace(new RegExp(`(<meta (?:property|name)="${clave}" content=")[^"]*(")`), `$1${escapar(valor)}$2`);
}

const base = fs.readFileSync(path.join(raiz, 'dist/index.html'), 'utf8');
const carpeta = path.join(raiz, 'dist/perfil');
fs.mkdirSync(carpeta, { recursive: true });

const perfilJs = fs.readdirSync(path.join(raiz, 'dist/assets')).find((archivo) => /^Perfil-.*\.js$/.test(archivo));
const precarga = `<link rel="modulepreload" crossorigin href="/assets/${perfilJs}" />`;
const vite = await createServer({ root: raiz, appType: 'custom', logLevel: 'error', server: { middlewareMode: true, hmr: false, watch: null } });
const { cascara, pagina } = await vite.ssrLoadModule('/src/servidor.jsx');

function escribir(archivo, html) {
  fs.writeFileSync(path.join(raiz, 'dist', archivo), html);
}

function conCuerpo(html, cuerpo) {
  return html.replace('<div id="root"></div>', () => `<div id="root">${cuerpo}</div>`);
}

async function armar(ruta, titulo, descripcion, cabeza = '') {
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
    .replace('</head>', `${cabeza}</head>`);
  escribir(`${ruta.slice(1)}.html`, conCuerpo(html, await pagina(ruta)));
}

for (const perfil of perfiles) {
  await armar(`/perfil/${perfil.id}`, tituloPerfil(perfil), descripcionPerfil(perfil, etiqueta(perfil.vector, ejes)), precarga);
}

for (const [clave, { titulo, descripcion }] of Object.entries(PAGINAS)) {
  await armar(`/${clave}`, titulo, descripcion);
}

const sinIndexar = base
  .replace(/<title>[^<]*<\/title>/, '<title>Página no encontrada · uy12ejes</title>')
  .replace(/<link rel="canonical"[^>]*>/, '<meta name="robots" content="noindex" />');
escribir('404.html', conCuerpo(sinIndexar, await pagina('/404')));
escribir('app.html', conCuerpo(base, cascara()));
escribir('index.html', conCuerpo(base, await pagina('/')));

await vite.close();
console.log(`Prerender: inicio, ${perfiles.length} perfiles y ${Object.keys(PAGINAS).length} secciones`);
