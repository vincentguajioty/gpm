import { useState } from 'react';
import { Button, Form, InputGroup } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Activity from 'components/widgets/Activity';

import { Axios } from 'helpers/axios';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { commandeAddComment } from 'helpers/yupValidationSchema';

/**
 * Historique d'une commande (frise d'{@link Activity}) et ajout d'une note (`commandes/addComment`).
 *
 * @param {object} props
 * @param {number|string} props.idCommande Commande.
 * @param {object} props.commande Commande chargée (`timeLine`).
 * @param {Function} props.recharger Recharge la page après un enregistrement.
 */
const OneCommandeTimeLine = ({ idCommande, commande, recharger }) => {
    const [isLoading, setIsLoading] = useState(false);
    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm({
        resolver: yupResolver(commandeAddComment),
    });

    const postComment = async (data) => {
        try {
            setIsLoading(true);

            await Axios.post('/commandes/addComment', {
                idCommande: idCommande,
                comment: data.comment,
            });

            recharger();
            setIsLoading(false);
            reset();
        } catch (error) {
            console.log(error);
        }
    };

    return (
        <>
            <Form
                className="mb-3"
                onSubmit={handleSubmit(postComment)}
            >
                <InputGroup>
                    <Form.Control
                        size="sm"
                        type="text"
                        placeholder="Ajouter une note"
                        name="comment"
                        id="comment"
                        {...register('comment')}
                    />
                    <small className="text-danger">{errors.comment?.message}</small>
                    <Button
                        variant="outline-primary"
                        type="submit"
                        disabled={isLoading}
                    >
                        <FontAwesomeIcon icon="comment" />
                    </Button>
                </InputGroup>
            </Form>

            {commande.timeLine.map((activity, index) => (
                <Activity
                    key={activity.id}
                    activity={activity}
                    isLast={index === commande.timeLine.length - 1}
                />
            ))}
        </>
    );
};

export default OneCommandeTimeLine;
