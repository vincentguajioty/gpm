import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import AuthCGULayout from 'layouts/AuthCGULayout';
import IconButton from 'components/common/IconButton';
import { useNavigate } from 'react-router';

import { Axios } from 'helpers/axios';
import { nl2br } from 'helpers/nl2br';

const LoginCGU = () => {
    const navigate = useNavigate();

    const [cgu, setCgu] = useState('');
    const getCGU = useCallback(async (estActif = () => true) => {
        try {
            let dbQuery = await Axios.get('/getCGU');
            if (!estActif()) {
                return;
            }
            setCgu(dbQuery.data[0].cnilDisclaimer);
        } catch (error) {
            console.log(error);
        }
    }, []);
    useChargement(getCGU);

    const acceptCGU = async () => {
        try {
            const accept = await Axios.post('/acceptCGU');
            if (accept.status == 201) {
                navigate('/logout');
            }
        } catch (error) {
            console.log(error);
        }
    };

    const rejectCGU = () => {
        navigate('/logout');
    };

    return (
        <AuthCGULayout>
            <p>{nl2br(cgu)}</p>
            <p>
                <IconButton
                    icon="check"
                    variant="success"
                    className="mb-1"
                    onClick={acceptCGU}
                >
                    J'accepte les CGU (reconnexion nécessaire)
                </IconButton>
                <IconButton
                    icon="eject"
                    variant="danger"
                    onClick={rejectCGU}
                >
                    Je refuse les CGU
                </IconButton>
            </p>
        </AuthCGULayout>
    );
};

export default LoginCGU;
