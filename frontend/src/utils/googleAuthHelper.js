/**
 * Google Identity Services & OAuth 2.0 Client Helper
 * Supports Google One Tap, Google Sign-In Popup, and JWT ID Token Parsing
 */

export const GOOGLE_CLIENT_ID =
  (typeof import.meta !== 'undefined' && import.meta?.env?.VITE_GOOGLE_CLIENT_ID) ||
  '301166797048-abio94r4ol29e322koa0f9go3noih6u3.apps.googleusercontent.com';

/**
 * Safely parse a Google JWT ID Token without third-party dependencies
 */
export function parseGoogleJwt(token) {
  try {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      window
        .atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.warn('Failed to parse Google JWT credential:', error);
    return null;
  }
}

/**
 * Wait for Google Identity Services script (window.google) to load
 */
export function waitForGoogleScript(timeoutMs = 6000) {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && window.google?.accounts?.oauth2) {
      return resolve(window.google);
    }

    if (typeof document !== 'undefined' && !document.querySelector('script[src*="accounts.google.com/gsi/client"]')) {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }

    const startTime = Date.now();
    const interval = setInterval(() => {
      if (typeof window !== 'undefined' && (window.google?.accounts?.oauth2 || window.google?.accounts?.id)) {
        clearInterval(interval);
        return resolve(window.google);
      }
      if (Date.now() - startTime > timeoutMs) {
        clearInterval(interval);
        return resolve(null);
      }
    }, 100);
  });
}

/**
 * Trigger official Google Sign-In flow
 * 1. Checks if Google Identity Services is available
 * 2. Initializes with the configured Client ID
 * 3. Handles OAuth token client popup or One Tap ID credential
 */
export async function triggerGoogleSignIn({ onCredential, onError, autoPrompt = true }) {
  const google = await waitForGoogleScript();

  if (!google || (!google.accounts?.oauth2 && !google.accounts?.id)) {
    const currentOrigin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173';
    if (onError) {
      onError(
        `Google Sign-In could not connect to Google (${currentOrigin}). Check your internet/ad-blocker and Authorized JavaScript origins in Google Cloud Console.`
      );
    }
    return;
  }

  let settled = false;
  const fail = (message) => {
    if (settled) return;
    settled = true;
    if (onError) onError(message);
  };
  const succeed = (profile) => {
    if (settled) return;
    settled = true;
    if (onCredential) onCredential(profile);
  };

  try {
    // Prefer OAuth 2.0 Token Client for interactive button clicks
    if (google.accounts?.oauth2) {
      const tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: 'email profile openid',
        callback: async (tokenResponse) => {
          if (tokenResponse?.error) {
            console.warn('Google OAuth token error:', tokenResponse.error);
            fail(tokenResponse.error_description || tokenResponse.error);
            return;
          }

          if (!tokenResponse?.access_token) {
            fail('Google Sign-In did not return an access token.');
            return;
          }

          try {
            const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
              headers: { Authorization: `Bearer ${tokenResponse.access_token}` }
            });
            if (!res.ok) {
              fail('Could not verify your Google account details. Please try again.');
              return;
            }
            const info = await res.json();
            if (!info?.email) {
              fail('Google did not provide an email address for this account.');
              return;
            }
            succeed({
              accessToken: tokenResponse.access_token,
              email: info.email,
              name: info.name || info.email.split('@')[0],
              avatar: info.picture || '',
              googleId: info.sub || ''
            });
          } catch (fetchErr) {
            console.warn('Failed fetching userinfo with Google access token:', fetchErr);
            fail('Failed to connect to Google userinfo service. Please try again.');
          }
        },
        error_callback: (err) => {
          if (err?.type === 'popup_closed') {
            fail('Google Sign-In window was closed.');
          } else if (err?.type === 'popup_failed_to_open') {
            fail('Google Sign-In popup was blocked by your browser. Please allow popups and try again.');
          } else {
            fail(err?.message || 'Google Sign-In could not be completed.');
          }
        }
      });

      tokenClient.requestAccessToken({ prompt: 'select_account' });
      return;
    }

    google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: (response) => {
        if (!response?.credential) {
          fail('Google did not return a valid credential.');
          return;
        }

        const payload = parseGoogleJwt(response.credential);
        if (!payload || !payload.email) {
          fail('Unable to parse Google account details.');
          return;
        }

        succeed({
          credential: response.credential,
          email: payload.email,
          name: payload.name || payload.given_name || payload.email.split('@')[0],
          avatar: payload.picture || '',
          googleId: payload.sub || ''
        });
      },
      auto_select: false,
      cancel_on_tap_outside: true
    });

    if (autoPrompt) {
      google.accounts.id.prompt((notification) => {
        if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
          const reason = notification.getNotDisplayedReason?.() || notification.getSkippedReason?.() || '';
          console.info('Google prompt note:', reason);
          if (reason === 'origin_not_allowed' || reason === 'opt_out_or_no_session') {
            console.warn(`Origin http://${window.location.host} needs to be added in Google Cloud Console.`);
          }
          fail('Google Sign-In prompt could not be displayed. Please sign in with your email and password.');
        }
      });
    } else {
      fail('Google Sign-In is unavailable in this browser.');
    }
  } catch (err) {
    console.error('Google Sign-In initialization exception:', err);
    fail(err.message || 'Google Sign-In encountered an error.');
  }
}
