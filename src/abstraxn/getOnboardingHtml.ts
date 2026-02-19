/**
 * Returns HTML for Abstraxn email → OTP onboarding (runs in WebView; uses @abstraxn/signer-core).
 * Injects apiKey and posts result to React Native via ReactNativeWebView.postMessage.
 */
export function getOnboardingHtml(apiKey: string): string {
  const escapedKey = apiKey.replace(/'/g, "\\'").replace(/</g, '\\u003c');
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Sign In</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: system-ui, sans-serif; margin: 0; padding: 24px; min-height: 100vh; background: rgba(30,27,75,0.95); color: #fff; display: flex; align-items: center; justify-content: center; }
    .card { background: rgba(45,42,90,0.95); border-radius: 16px; padding: 28px; max-width: 400px; width: 100%; border: 1px solid rgba(255,255,255,0.08); }
    h1 { font-size: 24px; font-weight: 600; text-align: center; margin: 0 0 24px; }
    label { display: block; font-size: 14px; margin-bottom: 8px; }
    input { width: 100%; background: #1f2937; border: 1px solid #4b5563; border-radius: 12px; padding: 14px 16px; font-size: 16px; color: #fff; margin-bottom: 20px; }
    input::placeholder { color: #9ca3af; }
    button { width: 100%; background: #1e3a5f; color: #fff; border: none; border-radius: 12px; padding: 14px; font-size: 16px; font-weight: 600; cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
    button:disabled { opacity: 0.6; cursor: not-allowed; }
    .error { color: #f87171; font-size: 14px; margin-bottom: 12px; }
    .step { display: none; }
    .step.active { display: block; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Sign In</h1>
    <div id="step-email" class="step active">
      <label>Email Address</label>
      <input id="email" type="email" placeholder="Enter your email" autocomplete="email" />
      <div id="email-error" class="error"></div>
      <button id="btn-continue" type="button">Continue</button>
    </div>
    <div id="step-otp" class="step">
      <label>Verification code</label>
      <input id="otp" type="text" placeholder="Enter 6-digit code" inputmode="numeric" maxlength="6" />
      <div id="otp-error" class="error"></div>
      <button id="btn-verify" type="button">Verify</button>
    </div>
    <div id="step-loading" class="step">
      <p style="text-align:center;">Connecting…</p>
    </div>
  </div>
  <script>
    window.__ABSTRAXN_API_KEY__ = '${escapedKey}';
  </script>
  <script type="module">
    (function() {
      const post = (payload) => { try { if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) window.ReactNativeWebView.postMessage(JSON.stringify(payload)); } catch (err) {} };
      const postLog = (msg, detail) => { post({ type: 'log', message: msg, detail: detail != null ? String(detail) : undefined }); };
      const apiKey = window.__ABSTRAXN_API_KEY__ || '';
      postLog('WebView script started', 'apiKey length: ' + (apiKey ? apiKey.length : 0));
      if (!apiKey) {
        document.body.innerHTML = '<div class="card"><p class="error">Missing API key.</p></div>';
        post({ type: 'error', message: 'Missing API key' });
        return;
      }
      const show = (id) => { document.querySelectorAll('.step').forEach(el => el.classList.remove('active')); const e = document.getElementById(id); if (e) e.classList.add('active'); };
      const setError = (id, msg) => { const e = document.getElementById(id); if (e) e.textContent = msg || ''; };
      let wallet = null;
      let otpId = null;

      function onContinueClick(e) {
        e.preventDefault();
        e.stopPropagation();
        postLog('Continue clicked');
        const emailEl = document.getElementById('email');
        const email = (emailEl && emailEl.value || '').trim();
        postLog('Email value', email || '(empty)');
        setError('email-error', '');
        if (!email) { setError('email-error', 'Please enter your email.'); return; }
        if (!wallet) { setError('email-error', 'Loading SDK…'); postLog('SDK not ready yet'); return; }
        (async function() {
          try {
            postLog('Calling loginWithOTP...');
            const res = await wallet.loginWithOTP(email);
            otpId = res && res.otpId;
            postLog('loginWithOTP result', otpId ? 'otpId: ' + otpId : 'no otpId');
            if (otpId) { show('step-otp'); } else { setError('email-error', 'Could not send code.'); }
          } catch (err) {
            const msg = err && err.message ? String(err.message) : String(err);
            postLog('loginWithOTP error', msg);
            setError('email-error', msg || 'Failed to send code.');
          }
        })();
      }

      function onVerifyClick(e) {
        e.preventDefault();
        e.stopPropagation();
        postLog('Verify clicked');
        const otpEl = document.getElementById('otp');
        const code = (otpEl && otpEl.value || '').trim();
        setError('otp-error', '');
        if (!otpId || !code) { setError('otp-error', 'Please enter the code.'); return; }
        show('step-loading');
        (async function() {
          try {
            await wallet.verifyOTP(otpId, code);
            await wallet.connect();
            const address = await wallet.getAddress();
            const user = wallet.user || {};
            post({ type: 'connected', address, user: { id: user.id, email: user.email, userName: user.userName } });
          } catch (err) {
            show('step-otp');
            setError('otp-error', err && err.message || 'Verification failed.');
          }
        })();
      }

      function bindButton(el, handler) {
        if (!el) return;
        el.addEventListener('click', handler, false);
        el.addEventListener('touchend', function(te) { te.preventDefault(); handler(te); }, { passive: false });
      }
      var btnContinue = document.getElementById('btn-continue');
      var btnVerify = document.getElementById('btn-verify');
      if (!btnContinue || !btnVerify) { postLog('ERROR', 'buttons not found'); return; }
      bindButton(btnContinue, onContinueClick);
      bindButton(btnVerify, onVerifyClick);
      postLog('Button handlers attached (SDK loading in background)');

      (async function loadSdk() {
        try {
          postLog('Loading SDK (esm.sh resolves deps)...');
          const { AbstraxnWallet } = await import('https://esm.sh/@abstraxn/signer-core@1.0.3');
          postLog('SDK loaded, creating wallet');
          wallet = new AbstraxnWallet({ apiKey, autoConnect: false });
          postLog('Wallet ready');
          setError('email-error', '');
        } catch (err) {
          const msg = err && err.message ? String(err.message) : String(err);
          document.body.innerHTML = '<div class="card"><p class="error">Failed to load wallet SDK.</p></div>';
          postLog('SDK load failed', msg);
          post({ type: 'error', message: msg });
        }
      })();
    })();
  </script>
</body>
</html>`;
}
