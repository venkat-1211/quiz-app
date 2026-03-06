import { useState } from 'react';

const useConfirm = () => {
  const [confirmState, setConfirmState] = useState({
    open: false,
    title: '',
    message: '',
    confirmText: 'Confirm',
    cancelText: 'Cancel',
    onConfirm: null,
  });

  const confirm = (options) => {
    return new Promise((resolve) => {
      setConfirmState({
        open: true,
        title: options.title || 'Confirm',
        message: options.message || 'Are you sure?',
        confirmText: options.confirmText || 'Confirm',
        cancelText: options.cancelText || 'Cancel',
        onConfirm: () => {
          resolve(true);
          setConfirmState({ open: false, onConfirm: null });
        },
        onCancel: () => {
          resolve(false);
          setConfirmState({ open: false, onConfirm: null });
        },
      });
    });
  };

  const handleClose = () => {
    if (confirmState.onCancel) {
      confirmState.onCancel();
    }
    setConfirmState({ open: false, onConfirm: null });
  };

  const handleConfirm = () => {
    if (confirmState.onConfirm) {
      confirmState.onConfirm();
    }
  };

  return {
    confirm,
    confirmState,
    handleClose,
    handleConfirm,
  };
};

export default useConfirm;