import { useEffect } from 'react';
import { Form } from 'react-bootstrap';

/**
 * Étape 2 du transfert : quantité à transférer (au plus la quantité de la source).
 *
 * @param {object} props
 * @param {Function} props.register `register` du formulaire de transfert.
 * @param {Function} props.setValue `setValue` du formulaire de transfert (react-hook-form).
 * @param {object} props.errors Erreurs du formulaire.
 * @param {object} props.valeurs Valeurs courantes du formulaire.
 */
const TransfertsMaterielsOpeStep2 = ({ register, setValue, errors, valeurs }) => {
    useEffect(() => {
        setValue('step', 2);
    }, [setValue]);

    return (
        <>
            <Form.Group className="mb-3">
                <Form.Label>Quantité à transférer (max:{valeurs.quantiteReserve})</Form.Label>
                <Form.Control
                    className="mb-1"
                    size="sm"
                    name="qttTransfert"
                    id="qttTransfert"
                    type="number"
                    min={1}
                    max={valeurs.quantiteReserve}
                    step="1"
                    {...register('qttTransfert')}
                />
                <small className="text-danger">{errors.qttTransfert?.message}</small>
            </Form.Group>
        </>
    );
};

export default TransfertsMaterielsOpeStep2;
