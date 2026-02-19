import React from 'react';
import { StatusBar, StyleSheet, useColorScheme, View } from 'react-native';
import { AbstraxnProvider } from './src/abstraxn';

import WalletScreen from './WalletScreen';

// Set your Abstraxn API key (from https://www.npmjs.com/package/@abstraxn/signer-react)
const ABSTRAXN_API_KEY = 'zuFW0w0vO89IZpTTKvGp03TurQcIhDJp';

function App(): React.JSX.Element {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <AbstraxnProvider
      config={{
        apiKey: ABSTRAXN_API_KEY,
        ui: { modal: true, onboardTitle: 'Sign In' },
      }}
    >
      <View style={styles.container}>
        <StatusBar
          barStyle={isDarkMode ? 'light-content' : 'dark-content'}
          backgroundColor={isDarkMode ? 'black' : 'white'}
        />
        <WalletScreen />
      </View>
    </AbstraxnProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;
