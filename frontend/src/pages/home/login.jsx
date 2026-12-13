import LoginForm from 'components/connexion/LoginFom';

/** Page `/login` : formulaire de connexion, avec libellés ({@link LoginForm}). */
const Login = () => {
    return (
        <LoginForm
            layout="split"
            hasLabel
        />
    );
};

export default Login;
