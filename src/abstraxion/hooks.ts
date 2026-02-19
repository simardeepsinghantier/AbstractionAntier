import { useContext, useEffect, useState } from 'react';
import { AbstraxionContext, AbstraxionContextProps } from './index';
import { GranteeSignerClient } from '@burnt-labs/abstraxion-core';
import { testnetChainInfo } from '@burnt-labs/constants';

export const useAbstraxionAccount = () => {
  const context = useContext(AbstraxionContext);
  return {
    data: {
      bech32Address: context.granterAddress,
    },
    isConnected: context.isConnected,
    isConnecting: context.isConnecting,
    login: context.login,
    logout: context.logout,
  };
};

export const useAbstraxionSigningClient = () => {
  const { isConnected, abstraxionAccount, granterAddress, rpcUrl } =
    useContext(AbstraxionContext);
  const [client, setClient] = useState<GranteeSignerClient | undefined>(
    undefined,
  );

  useEffect(() => {
    const getSigner = async () => {
      if (!isConnected || !abstraxionAccount || !granterAddress) {
        setClient(undefined);
        return;
      }
      try {
        // We need to fetch grantee address from the account typically
        // For simplicity assuming the first account is the grantee
        // In real impl, check how AbstraxionCore handles this or provided wallet
        const accounts = await abstraxionAccount.getAccounts();
        const granteeAddress = accounts[0].address;

        const directClient = await GranteeSignerClient.connectWithSigner(
          rpcUrl || testnetChainInfo.rpc,
          abstraxionAccount,
          {
            granterAddress,
            granteeAddress,
            // gasPrice, treasury etc. defaults
          },
        );
        setClient(directClient);
      } catch (e) {
        console.error('Error creating signing client', e);
        setClient(undefined);
      }
    };
    getSigner();
  }, [isConnected, abstraxionAccount, granterAddress, rpcUrl]);

  return { client };
};
