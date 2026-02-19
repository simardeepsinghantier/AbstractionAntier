import React, {
  createContext,
  useCallback,
  useEffect,
  useState,
  ReactNode,
} from 'react';
import { AbstraxionAuth } from '@burnt-labs/abstraxion-core';
import { testnetChainInfo, xionGasValues } from '@burnt-labs/constants';
import { GasPrice } from '@cosmjs/stargate';
import { CLIStorageStrategy } from './CLIStorageStrategy';
import { CLIRedirectStrategy } from './CLIRedirectStrategy';

// Initialize core auth with custom strategies
export const abstraxionAuth = new AbstraxionAuth(
  new CLIStorageStrategy(),
  new CLIRedirectStrategy(),
);

export interface AbstraxionContextProps {
  isConnected: boolean;
  setIsConnected: (value: boolean) => void;
  isConnecting: boolean;
  isInitializing: boolean;
  isLoggingIn: boolean;
  abstraxionError: string;
  abstraxionAccount: any;
  granterAddress: string;
  login: () => Promise<void>;
  logout: () => void;
  rpcUrl: string;
}

export const AbstraxionContext = createContext<AbstraxionContextProps>(
  {} as AbstraxionContextProps,
);

interface AbstraxionProviderProps {
  children: ReactNode;
  config?: {
    rpcUrl?: string;
  };
}

export function AbstraxionProvider({
  children,
  config: { rpcUrl = testnetChainInfo.rpc } = {},
}: AbstraxionProviderProps) {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [abstraxionError, setAbstraxionError] = useState('');
  const [abstraxionAccount, setAbstraxionAccount] = useState<any>(undefined);
  const [granterAddress, setGranterAddress] = useState('');

  // Configure instance
  useEffect(() => {
    // Basic configuration - expand args as needed by AbstraxionAuth.configureAbstraxionInstance
    // For now passing rpcUrl and undefined for others to use defaults/skips
    try {
      abstraxionAuth.configureAbstraxionInstance(
        rpcUrl,
        [], // contracts
        false, // stake
        [], // bank
        undefined, // callbackUrl
        undefined, // treasury
        undefined, // indexerUrl
      );
    } catch (e) {
      console.warn('Config warning', e);
    }
  }, [rpcUrl]);

  // Handle redirect callbacks
  useEffect(() => {
    const redirectStrategy = abstraxionAuth[
      'redirectStrategy'
    ] as CLIRedirectStrategy; // Accessing private/protected if needed or via interface
    if (redirectStrategy && redirectStrategy.setReactStateCallback) {
      redirectStrategy.setReactStateCallback(params => {
        if (params.granter) {
          // Handle successful redirect return
          // The subscription to auth state change should pick this up ideally,
          // but we trigger connection state here if needed
        }
      });
    }
  }, []);

  // Subscribe to auth state changes
  useEffect(() => {
    const unsubscribe = abstraxionAuth.subscribeToAuthStateChange(
      async newState => {
        if (newState !== isConnected) {
          if (newState) {
            try {
              const account = await abstraxionAuth.getLocalKeypair();
              const granter = await abstraxionAuth.getGranter();
              setAbstraxionAccount(account);
              setGranterAddress(granter || '');
              setIsConnected(true);
              setIsConnecting(false);
            } catch (e) {
              console.error(
                'Error fetching account after auth state change',
                e,
              );
            }
          } else {
            setIsConnected(false);
            setAbstraxionAccount(undefined);
            setGranterAddress('');
          }
          setIsLoggingIn(false);
          setIsInitializing(false);
        }
      },
    );
    return () => {
      unsubscribe?.();
    };
  }, [isConnected]);

  // Initial check
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const account = await abstraxionAuth.getLocalKeypair();
        const granter = await abstraxionAuth.getGranter();
        if (account && granter) {
          setAbstraxionAccount(account);
          setGranterAddress(granter);
          setIsConnected(true);
        }
      } catch (e) {
        // Not authenticated
      } finally {
        setIsInitializing(false);
      }
    };
    checkAuth();
  }, []);

  const login = async () => {
    setIsLoggingIn(true);
    try {
      await abstraxionAuth.login();
    } catch (error) {
      console.error('Login error', error);
      setAbstraxionError('Login failed');
      setIsLoggingIn(false);
    }
  };

  const logout = () => {
    abstraxionAuth.logout();
    setIsConnected(false);
    setAbstraxionAccount(undefined);
    setGranterAddress('');
  };

  return (
    <AbstraxionContext.Provider
      value={{
        isConnected,
        setIsConnected,
        isConnecting,
        isInitializing,
        isLoggingIn,
        abstraxionError,
        abstraxionAccount,
        granterAddress,
        login,
        logout,
        rpcUrl,
      }}
    >
      {children}
    </AbstraxionContext.Provider>
  );
}
