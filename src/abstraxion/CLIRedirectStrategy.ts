import { Linking } from 'react-native';
import InAppBrowser from 'react-native-inappbrowser-reborn';

export class CLIRedirectStrategy {
  private redirectCallback?: (params: any) => void;
  private reactStateCallback?: (params: any) => void;

  async getCurrentUrl(): Promise<string> {
    return 'abstractionantier://'; // Schema from app.json/Info.plist
  }

  async redirect(url: string): Promise<void> {
    try {
      if (await InAppBrowser.isAvailable()) {
        const result = await InAppBrowser.openAuth(
          url,
          'abstractionantier://',
          {
            // iOS Properties
            dismissButtonStyle: 'cancel',
            preferredBarTintColor: '#000000',
            preferredControlTintColor: 'white',
            readerMode: false,
            animated: true,
            modalPresentationStyle: 'fullScreen',
            modalTransitionStyle: 'coverVertical',
            modalEnabled: true,
            enableBarCollapsing: false,
            // Android Properties
            showTitle: true,
            toolbarColor: '#000000',
            secondaryToolbarColor: 'black',
            enableUrlBarHiding: true,
            enableDefaultShare: false,
            forceCloseOnRedirection: false,
          },
        );

        if (result.type === 'success' && result.url) {
          this.handleRedirectResult(result.url);
        }
      } else {
        Linking.openURL(url);
      }
    } catch (error) {
      console.warn('Redirect error:', error);
    }
  }

  private handleRedirectResult(url: string) {
    const params = this.parseUrlParams(url);
    if (this.redirectCallback) this.redirectCallback(params);
    if (this.reactStateCallback) this.reactStateCallback(params);
  }

  private parseUrlParams(url: string) {
    // Simple query param parser
    const regex = /[?&]([^=#]+)=([^&#]*)/g;
    const params: any = {};
    let match;
    while ((match = regex.exec(url))) {
      params[match[1]] = decodeURIComponent(match[2]);
    }
    return {
      granter: params.granter || null,
    };
  }

  async onRedirectComplete(callback: (params: any) => void): Promise<void> {
    this.redirectCallback = callback;
  }

  async removeRedirectHandler(): Promise<void> {
    this.redirectCallback = undefined;
  }

  setReactStateCallback(callback: (params: any) => void): void {
    this.reactStateCallback = callback;
  }

  async getUrlParameter(param: string): Promise<string | null> {
    // Not typically needed if onRedirectComplete handles the flow,
    // but strict implementation might require checking initial URL
    return null;
  }

  async cleanUrlParameters(paramsToRemove: string[]): Promise<void> {
    // No-op
  }
}
