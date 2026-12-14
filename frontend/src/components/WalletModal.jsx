import React from 'react';
import WalletPage from './WalletPage';

export const WalletModal = ({
  isOpen,
  onClose,
  userId,
  userName,
  onOpenDeliveryPartnerPortal
}) => {
  if (!isOpen) return null;

  return (
    <WalletPage
      isModal={true}
      onClose={onClose}
      onOpenDeliveryPartnerPortal={onOpenDeliveryPartnerPortal}
    />
  );
};

export default WalletModal;
