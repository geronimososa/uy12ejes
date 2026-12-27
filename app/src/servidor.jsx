import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import App, { precargar } from './App.jsx';
import Encabezado from './components/Encabezado.jsx';

export async function pagina(ruta) {
  await precargar(ruta);
  return renderToString(<StaticRouter location={ruta}><App /></StaticRouter>);
}

export function cascara() {
  return renderToString(
    <StaticRouter location="/resultado">
      <Encabezado onNavegar={() => {}} rutaTest="/test" />
      <main className="contenedor ancho cargando"><p className="nota">Cargando...</p></main>
    </StaticRouter>,
  );
}
