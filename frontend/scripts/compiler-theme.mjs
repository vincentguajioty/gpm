// Compile le thème Sass (Falcon + Bootstrap) vers public/css : theme.css, user.css et leurs versions RTL
// (theme.rtl.css, user.rtl.css), chargées par leur nom par hooks/useToggleStyle.js.
// Usage : npm run build:css [-- <dossier de sortie>]
// Les fichiers produits sont versionnés et servis tels quels, sans cartes des sources.
import fs from 'node:fs';
import path from 'node:path';
import * as sass from 'sass';
import rtlcss from 'rtlcss';

const racine = path.resolve(import.meta.dirname, '..');
const sortie = path.resolve(process.argv[2] ?? path.join(racine, 'public', 'css'));

// Les feuilles CSS de paquets (@import '…/x.css') restent des @import CSS après Sass : leur contenu est intégré
// en tête du fichier, dans l'ordre des imports (place imposée aux @import par CSS, comme le faisait webpack),
// après @charset, qui doit rester la toute première instruction du fichier
const integrerImportsCss = (css) => {
    const contenus = [];
    let reste = css.replace(/@import\s*['"]([^'"]+\.css)['"];\s*/g, (ligne, chemin) => {
        contenus.push(
            fs
                .readFileSync(path.join(racine, 'node_modules', chemin), 'utf8')
                .replace(/\r\n/g, '\n')
                .trim(),
        );
        return '';
    });
    let charset = '';
    reste = reste.replace(/^(@charset "[^"]+";|\uFEFF)\s*/, () => {
        charset = '@charset "UTF-8";\n';
        return '';
    });
    return charset + contenus.map((contenu) => contenu + '\n').join('') + reste;
};

fs.mkdirSync(sortie, { recursive: true });
for (const nom of ['theme', 'user']) {
    const resultat = sass.compile(path.join(racine, 'src', 'assets', 'scss', nom + '.scss'), {
        style: 'compressed',
        sourceMap: false,
        // Paquets (bootstrap/scss/…) résolus dans node_modules
        loadPaths: [path.join(racine, 'node_modules')],
        // Avertissements de dépréciation internes à Bootstrap (node_modules) : hors de notre périmètre
        quietDeps: true,
        // @import : seuls _config, _bootstrap et _bootstrap-root l'utilisent encore, pour charger Bootstrap 5, qui
        // n'est pas écrit en modules Sass (à retirer avec Bootstrap 6). Les autres dépréciations, migrées, font
        // échouer la compilation si elles réapparaissent.
        silenceDeprecations: ['import'],
        fatalDeprecations: ['global-builtin', 'color-functions', 'if-function'],
    });
    const css = integrerImportsCss(resultat.css);
    fs.writeFileSync(path.join(sortie, nom + '.css'), css + '\n');
    fs.writeFileSync(path.join(sortie, nom + '.rtl.css'), rtlcss.process(css) + '\n');
    console.log(path.relative(racine, sortie) + '/' + nom + '.css et ' + nom + '.rtl.css générés');
}
