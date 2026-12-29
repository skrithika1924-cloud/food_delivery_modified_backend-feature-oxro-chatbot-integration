import React from 'react';
import WalletPage from './WalletPage';

export const WalletModal = ({
  isOpen,
  onClose,
  userId,
  userName,
  user = null,
  onOpenAuthModal,
  onOpenDeliveryPartnerPortal
}) => {
  if (!isOpen) return null;

  return (
    <WalletPage
      isModal={true}
      onClose={onClose}
      user={user}
      onOpenAuthModal={onOpenAuthModal}
      onOpenDeliveryPartnerPortal={onOpenDeliveryPartnerPortal}
    />
  );
};

export default WalletModal;
