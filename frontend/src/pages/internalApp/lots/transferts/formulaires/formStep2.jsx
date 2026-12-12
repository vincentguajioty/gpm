import { useEffect } from 'react';
import { Form } from 'react-bootstrap';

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
