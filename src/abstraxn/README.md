# Abstraxn wallet (React Native)

Same functionality as **@abstraxn/signer-react** (used in the web quickstart) but for React Native.

## Why not @abstraxn/signer-react?

- **@abstraxn/signer-react** is web-only: it depends on **react-dom** and the DOM (ConnectButton, WalletModal, OnboardingUI are browser components).
- React Native has no DOM and no react-dom, so that package cannot run in the RN app.
- npm install would also pull react-dom and conflict with RN.

## How we get the same behaviour

| Web (signer-react)        | React Native (this folder)                    |
|---------------------------|------------------------------------------------|
| `AbstraxnProvider`        | `AbstraxnProvider` (config: apiKey, ui)        |
| `useAbstraxnWallet()`      | `useAbstraxnWallet()` (isConnected, address, disconnect, showOnboarding) |
| `ConnectButton`            | Button that calls `showOnboarding()`          |
| Onboarding (email → OTP)   | WebView loads signer-core from esm.sh, same flow |
| `WalletModal`              | `WalletModal` (address, user, disconnect)      |

We use **@abstraxn/signer-core** inside a **WebView** (where the browser environment exists) for email/OTP and connect; the rest is implemented in RN (provider, hooks, WalletModal).

## Dependencies

- **@abstraxn/signer-core** – in package.json for types/reference; the running SDK in the WebView is loaded from esm.sh.
- **react-native-webview** – hosts the sign-in flow.
- **@tanstack/react-query** – used by signer-react on web; we do not need it for this RN implementation.
