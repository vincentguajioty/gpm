import { useParams } from 'react-router';
import AuthPwdForgotten from 'layouts/AuthPwdForgotten';

import LoginPwdForgottenInit from './loginPwdForgottenInit';
import LoginPwdForgottenValidate from './loginPwdForgottenValidate';

/**
 * Page `/mdpOublie` (demande de réinitialisation, {@link LoginPwdForgottenInit}) et `/mdpOublie/:token` (lien
 * reçu par mail : choix du nouveau mot de passe, {@link LoginPwdForgottenValidate}).
 */
const LoginPwdForgotten = () => {
    let { token } = useParams();

    if (token) {
        return (
            <>
                <AuthPwdForgotten>
                    <LoginPwdForgottenValidate token={token} />
                </AuthPwdForgotten>
            </>
        );
    } else {
        return (
            <>
                <AuthPwdForgotten>
                    <LoginPwdForgottenInit />
                </AuthPwdForgotten>
            </>
        );
    }
};

export default LoginPwdForgotten;
