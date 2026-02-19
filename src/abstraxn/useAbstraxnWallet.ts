import { useContext } from 'react';
import { AbstraxnContext } from './AbstraxnContext';

/**
 * Mirrors @abstraxn/signer-react useAbstraxnWallet():
 * isConnected, address, disconnect, and showOnboarding (replaces ConnectButton click).
 */
export function useAbstraxnWallet() {
  const ctx = useContext(AbstraxnContext);
  return {
    isConnected: ctx.isConnected,
    address: ctx.address,
    user: ctx.user,
    loading: ctx.isConnecting,
    showOnboarding: ctx.showOnboarding,
    disconnect: ctx.disconnect,
  };
}
