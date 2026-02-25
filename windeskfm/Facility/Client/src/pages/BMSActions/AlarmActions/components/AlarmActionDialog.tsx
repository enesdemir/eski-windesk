import React, { useState, useRef } from 'react';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { Toast } from 'primereact/toast';
import { Dropdown } from 'primereact/dropdown';
import BMSActionsService from '@/services/bmsActions';
import { useTranslation } from 'react-i18next';
import { Checkbox } from 'primereact/checkbox';
interface AlarmActionDialogProps {
  visible: boolean;
  onHide: () => void;
  onSuccess: () => void;
}

export const AlarmActionDialog: React.FC<AlarmActionDialogProps> = ({ 
  visible, 
  onHide, 
  onSuccess 
}) => {
  const { t } = useTranslation(["common"]);
  const [alarmType, setAlarmType] = useState('');
  const [alarmNo, setAlarmNo] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [suppression, setSuppression] = useState(true);
  const toastRef = useRef<any>(null);

  const alarmTypes = [
    { label: 'Location', value: 'location' },
    { label: 'Device', value: 'device' }
  ];

  const handleSubmit = () => {

    if (!alarmType) {
      toastRef.current?.show({ 
        severity: 'error', 
        summary: 'Error', 
        detail: t('Please select an alarm type'),
        life: 3000 
      });
      return;
    }

    if (!alarmNo.trim()) {
      toastRef.current?.show({ 
        severity: 'error', 
        summary: 'Error', 
        detail: t('Please enter an code'),
        life: 3000 
      });
      return;
    }

    setIsSubmitting(true);

    BMSActionsService.create({
      alarm_suppression: {
        id: alarmNo,
        kind: alarmType,
        cmd: suppression
      },
      name: alarmNo + " - " + alarmType + " - " + (suppression ? t('Suppression') : t('No Suppression')),

      operation_type: "alarm-" + alarmType,
    }).then((res) => {
      setIsSubmitting(false);
      setAlarmType('');
      setAlarmNo('');
      
      // Show success message
      toastRef.current?.show({ 
        severity: 'success', 
        summary: 'Success', 
        detail: t('Operation completed successfully'), 
        life: 3000 
      });
      
      // Call success callback
      onSuccess();
      
      // Close dialog
      onHide();
    }).catch((err) => {
      setIsSubmitting(false);
      toastRef.current?.show({ 
        severity: 'error', 
        summary: 'Error', 
        detail: t('Operation failed'), 
        life: 3000 
      });
    });
  
  };

  const renderFooter = () => {
    return (
      <div>
        <Button 
          label={t('Cancel')} 
          icon="pi pi-times" 
          onClick={onHide} 
          className="p-button-text" 
        />
        <Button 
          label={t('Submit')} 
          icon="pi pi-check" 
          onClick={handleSubmit} 
          loading={isSubmitting} 
        />
      </div>
    );
  };

  return (
    <>
      <Toast ref={toastRef} />
      <Dialog 
        header={t('Add New Alarm Action')} 
        visible={visible} 
        style={{ width: '450px' }} 
        footer={renderFooter()} 
        onHide={onHide}
      >
        <div className="p-fluid">
          <div className="field">
            <label htmlFor="alarmType">{t('Alarm Type')}</label>
            <Dropdown
              id="alarmType"
              value={alarmType}
              options={alarmTypes}
              onChange={(e) => setAlarmType(e.value)}
              placeholder={t('Select alarm type')}
            />
          </div>
          <div className="field">
            <label htmlFor="alarmNo">{alarmType === 'location' ? t('Location Code') : t('Device Code')}</label>
            <InputText 
              id="alarmNo" 
              value={alarmNo} 
              onChange={(e) => setAlarmNo(e.target.value)} 
              placeholder={alarmType === 'location' ? t('Enter location code') : t('Enter device code')}
            />
          </div>
          {/* suppresion true or false */}
          <div className="field">
            <label htmlFor="suppression" className='flex align-items-center gap-2'>{t('Suppression')}</label>
            <Checkbox
              id="suppression"
              checked={suppression}
              onChange={(e) => setSuppression(e.checked || false)}
            />
          </div>
        </div>
      </Dialog>
    </>
  );
};

export default AlarmActionDialog; 