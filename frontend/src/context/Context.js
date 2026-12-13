import { createContext } from 'react';
import { settings } from 'config';

/**
 * Réglages du thème (mode nuit, sens d'écriture, position et repli du menu…) et leur modification, fournis par
 * `Main.jsx` : `const { config: { isDark }, setConfig } = use(AppContext);` puis `setConfig('isDark', !isDark)`.
 * Les réglages sont conservés dans le stockage local. Valeur par défaut : `settings` de `config.js`.
 */
const AppContext = createContext(settings);

export default AppContext;
