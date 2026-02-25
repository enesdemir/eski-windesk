import React from 'react';
import { Dialog } from 'primereact/dialog';
import { useTranslation } from 'react-i18next';
import DivideOperation from './components/DivideOperation';
import DefaultOperation from '../components/DefaultOperation';

interface FacilityOperationDialogProps {
    visible: boolean;
    onHide: () => void;
    operationData: any;
    refetchTable: () => void;
}

const FacilityOperationDialog: React.FC<FacilityOperationDialogProps> = ({ 
    visible, 
    onHide, 
    operationData,
    refetchTable
}) => {
    const { t } = useTranslation(['common']);


    const getDialogContent = () => {
        switch (operationData?.operation_type?.toLowerCase()) {
            case 'divide':
                return <DivideOperation operationData={operationData} refetchTable={refetchTable} />;
            default:
                return <DefaultOperation operationData={operationData} refetchTable={refetchTable} />;
        }
    };

    return (
        <Dialog
            header={`${t('Operation Details')} - ${t(operationData?.operation_type || '')}`}
            visible={visible}
            style={{ width: '50vw' }}
            onHide={onHide}
        >
            {getDialogContent()}
        </Dialog>
    );
};

export default FacilityOperationDialog; 