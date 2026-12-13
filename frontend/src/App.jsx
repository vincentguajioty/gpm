import { use, useEffect } from 'react';
import { BrowserRouter as Router } from 'react-router';

import { estChrome, estFirefox, estSafari, estWindows } from 'helpers/navigateur';
import AppContext from 'context/Context';
import FalconRoutes from 'routes';

import 'react-datepicker/dist/react-datepicker.css';

/**
 * Application : routeur et pages ({@link FalconRoutes}). Pose aussi sur `<html>` les classes du navigateur
 * (`windows`, `chrome`, `firefox`, `safari`) et de la position du menu (`double-top-nav-layout`) utilisées par le
 * thème.
 */
const App = () => {
    const HTMLClassList = document.getElementsByTagName('html')[0].classList;
    const {
        config: { navbarPosition },
    } = use(AppContext);

    useEffect(() => {
        if (estWindows()) {
            HTMLClassList.add('windows');
        }
        if (estChrome()) {
            HTMLClassList.add('chrome');
        }
        if (estFirefox()) {
            HTMLClassList.add('firefox');
        }
        if (estSafari()) {
            HTMLClassList.add('safari');
        }
    }, [HTMLClassList]);

    useEffect(() => {
        if (navbarPosition === 'double-top') {
            HTMLClassList.add('double-top-nav-layout');
        }
        return () => HTMLClassList.remove('double-top-nav-layout');
    }, [navbarPosition, HTMLClassList]);

    return (
        <Router>
            <FalconRoutes />
        </Router>
    );
};

export default App;
