import manifiesto from '../data/imagenes.json';

// Fotos locales: cada JPG de public/img tiene versiones WebP de varios anchos (las genera `npm run imagenes`)
// y src/data/imagenes.json dice cuáles. `fotoProps` devuelve los atributos de <img>: el JPG queda como `src`
// (respaldo) y el navegador elige entre los WebP según el ancho de pantalla y `sizes`.
// Una URL que no está en el manifiesto (p. ej. una foto que sube el panel) se deja igual, sin srcset.
//   <img {...fotoProps(src, '(max-width: 700px) 100vw, 50vw')} alt="" />
// `sizes` = el ancho que ocupa la foto en pantalla (como en cualquier <img sizes>). Sin él se asume todo el ancho.
export function fotoProps(src, sizes = '100vw') {
  const anchos = manifiesto[src];
  if (!anchos) return { src };
  const base = src.replace(/\.jpe?g$/i, '');
  return {
    src,
    srcSet: anchos.map(a => `${base}-${a}.webp ${a}w`).join(', '),
    sizes,
  };
}

/** La versión más grande (para el visor a pantalla completa). */
export function fotoGrande(src) {
  const anchos = manifiesto[src];
  return anchos ? `${src.replace(/\.jpe?g$/i, '')}-${anchos[anchos.length - 1]}.webp` : src;
}
