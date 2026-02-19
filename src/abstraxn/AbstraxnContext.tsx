import React, {
  createContext,
  useCallback,
  useState,
  useMemo,
  ReactNode,
} from 'react';
import { WebView } from 'react-native-webview';
import { Modal, View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { getOnboardingHtml } from './getOnboardingHtml';

export interface AbstraxnUser {
  id?: string;
  email?: string;
  userName?: string;
}

export interface AbstraxnContextValue {
  apiKey: string;
  isConnected: boolean;
  address: string | null;
  user: AbstraxnUser | null;
  isConnecting: boolean;
  showOnboarding: () => void;
  disconnect: () => void;
}

const defaultValue: AbstraxnContextValue = {
  apiKey: '',
  isConnected: false,
  address: null,
  user: null,
  isConnecting: false,
  showOnboarding: () => {},
  disconnect: () => {},
};

export const AbstraxnContext = createContext<AbstraxnContextValue>(defaultValue);

export interface AbstraxnProviderConfig {
  apiKey: string;
  ui?: {
    modal?: boolean;
    onboardTitle?: string;
  };
}

interface AbstraxnProviderProps {
  children: ReactNode;
  config: AbstraxnProviderConfig;
}

export function AbstraxnProvider({ children, config }: AbstraxnProviderProps) {
  const [isConnected, setIsConnected] = useState(false);
  const [address, setAddress] = useState<string | null>(null);
  const [user, setUser] = useState<AbstraxnUser | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [onboardingVisible, setOnboardingVisible] = useState(false);

  const showOnboarding = useCallback(() => {
    setIsConnecting(true);
    setOnboardingVisible(true);
  }, []);

  const disconnect = useCallback(() => {
    setIsConnected(false);
    setAddress(null);
    setUser(null);
  }, []);

  const handleMessage = useCallback((event: { nativeEvent: { data: string } }) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'log') {
        console.log('[Abstraxn WebView]', data.message, data.detail != null ? data.detail : '');
      } else if (data.type === 'connected') {
        console.log('[Abstraxn] Connected', data.address, data.user);
        setAddress(data.address || null);
        setUser(data.user || null);
        setIsConnected(true);
        setIsConnecting(false);
        setOnboardingVisible(false);
      } else if (data.type === 'error') {
        console.warn('[Abstraxn WebView error]', data.message);
        setIsConnecting(false);
        setOnboardingVisible(false);
      }
    } catch (e) {
      console.warn('[Abstraxn] onMessage parse error', e);
    }
  }, []);

  const closeOnboarding = useCallback(() => {
    setOnboardingVisible(false);
    setIsConnecting(false);
  }, []);

  const value = useMemo<AbstraxnContextValue>(
    () => ({
      apiKey: config.apiKey,
      isConnected,
      address,
      user,
      isConnecting,
      showOnboarding,
      disconnect,
    }),
    [config.apiKey, isConnected, address, user, isConnecting, showOnboarding, disconnect],
  );

  const html = config.apiKey ? getOnboardingHtml(config.apiKey) : '';
  // baseUrl must be https so IndexedDB is allowed (blocked for null/origin-less context).
  // Use esm.sh so dynamic import of SDK is same-origin and succeeds.
  const webViewBaseUrl = 'https://esm.sh/';

  return (
    <AbstraxnContext.Provider value={value}>
      {children}
      <Modal
        visible={onboardingVisible}
        transparent
        animationType="slide"
        onRequestClose={closeOnboarding}
      >
        <View style={styles.modal}>
          <View style={styles.header}>
            <TouchableOpacity onPress={closeOnboarding} style={styles.closeBtn}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>
          {html ? (
            <WebView
              source={{ html, baseUrl: webViewBaseUrl }}
              style={styles.webview}
              onMessage={handleMessage}
              javaScriptEnabled
              domStorageEnabled
              originWhitelist={['*']}
              mixedContentMode="compatibility"
            />
          ) : null}
        </View>
      </Modal>
    </AbstraxnContext.Provider>
  );
}

const styles = StyleSheet.create({
  modal: { flex: 1, backgroundColor: '#1e1b4b' },
  header: { flexDirection: 'row', justifyContent: 'flex-end', padding: 12 },
  closeBtn: { padding: 8 },
  closeText: { color: '#fff', fontSize: 20 },
  webview: { flex: 1 },
});
