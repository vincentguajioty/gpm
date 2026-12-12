import { use, useEffect } from 'react';
import { BrowserRouter as Router } from 'react-router';

import { estChrome, estFirefox, estSafari, estWindows } from 'helpers/navigateur';
import AppContext from 'context/Context';
import FalconRoutes from 'routes';

import 'react-datepicker/dist/react-datepicker.css';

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
