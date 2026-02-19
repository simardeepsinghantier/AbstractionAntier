import React, { useState } from 'react';
import { View, Text, StyleSheet, Button } from 'react-native';
import { useAbstraxnWallet, WalletModal } from './src/abstraxn';

/**
 * Matches reference flow from wallets-quickstart (abstraxn-signer-quickstart):
 * ConnectButton → Connect Wallet (showOnboarding), Open Wallet → WalletModal, Disconnect.
 */
export default function WalletScreen() {
  const { isConnected, address, loading, showOnboarding, disconnect } =
    useAbstraxnWallet();
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Abstraxn Signer Quickstart</Text>

      <View style={styles.statusContainer}>
        <Text
          style={[
            styles.statusText,
            isConnected ? styles.connected : styles.disconnected,
          ]}
        >
          Status: {isConnected ? 'Connected' : 'Disconnected'}
        </Text>
        {address ? (
          <Text style={styles.addressText}>Address: {address}</Text>
        ) : null}
      </View>

      <View style={styles.actionsContainer}>
        {!isConnected ? (
          <Button
            title={loading ? 'Connecting...' : 'Connect Wallet'}
            onPress={showOnboarding}
            disabled={loading}
          />
        ) : (
          <View>
            <Button
              title="Open Wallet"
              onPress={() => setIsWalletModalOpen(true)}
            />
            <Button title="Disconnect" onPress={() => void disconnect()} color="red" />
          </View>
        )}
      </View>

      {isConnected && (
        <WalletModal
          isOpen={isWalletModalOpen}
          onClose={() => setIsWalletModalOpen(false)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  statusContainer: {
    marginBottom: 30,
    alignItems: 'center',
  },
  statusText: {
    fontSize: 18,
    marginBottom: 10,
  },
  connected: {
    color: 'green',
  },
  disconnected: {
    color: 'red',
  },
  addressText: {
    fontSize: 14,
    color: '#555',
    fontFamily: 'monospace',
  },
  actionsContainer: {
    gap: 10,
  },
});
