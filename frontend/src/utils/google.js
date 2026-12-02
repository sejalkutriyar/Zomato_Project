const SCRIPT_ID = 'google-identity-services';
const CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();

export const isGoogleConfigured = Boolean(CLIENT_ID);

let scriptPromise = null;

function loadGoogleScript() {
  if (window.google?.accounts?.oauth2) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve, reject) => {
    const existing = document.getElementById(SCRIPT_ID);
    const script = existing || document.createElement('script');

    script.addEventListener(
      'load',
      () => {
        if (window.google?.accounts?.oauth2) resolve();
        else reject(new Error('Google sign-in failed to initialise. Please try again.'));
      },
      { once: true }
    );
    script.addEventListener(
      'error',
      () => {
        scriptPromise = null;
        reject(new Error('Could not load Google sign-in. Check your connection and try again.'));
      },
      { once: true }
    );

    if (!existing) {
      script.id = SCRIPT_ID;
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
  });

  return scriptPromise;
}

export async function requestGoogleAccessToken() {
  if (!CLIENT_ID) {
    throw new Error('Google sign-in is not configured yet. Use a demo account below.');
  }

  await loadGoogleScript();

  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (callback, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      callback(value);
    };
    const timer = setTimeout(
      () => finish(reject, new Error('Google sign-in timed out. Please try again.')),
      120000
    );

    try {
      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: CLIENT_ID,
        scope: 'openid email profile',
        prompt: 'select_account',
        callback: (response) => {
          if (response?.error || !response?.access_token) {
            finish(reject, new Error('Google sign-in was cancelled or denied. Please try again.'));
            return;
          }
          finish(resolve, response.access_token);
        },
        error_callback: (error) => {
          const closed = error?.type === 'popup_closed' || error?.type === 'popup_failed_to_open';
          finish(
            reject,
            new Error(
              closed
                ? 'The Google sign-in window was closed. Please try again.'
                : 'Google sign-in failed. Please try again.'
            )
          );
        },
      });
      client.requestAccessToken();
    } catch {
      finish(reject, new Error('Google sign-in could not start. Please try again.'));
    }
  });
}
