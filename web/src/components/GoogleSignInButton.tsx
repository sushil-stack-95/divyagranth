import React, { useEffect, useRef, useState } from 'react';
import { webApi } from '../api';

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: { theme?: string; size?: string; width?: number; text?: string },
          ) => void;
        };
      };
    };
  }
}

interface GoogleSignInButtonProps {
  onCredential: (idToken: string) => void;
  onError?: (message: string) => void;
}

export function GoogleSignInButton({ onCredential, onError }: GoogleSignInButtonProps) {
  const btnRef = useRef<HTMLDivElement | null>(null);
  const [clientId, setClientId] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    webApi
      .getOAuthConfig()
      .then((cfg) => setClientId(cfg.googleClientId))
      .catch(() => setClientId(null))
      .finally(() => setChecked(true));
  }, []);

  useEffect(() => {
    if (!clientId || !btnRef.current || !window.google?.accounts?.id) return;
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: (response) => {
        if (response.credential) {
          onCredential(response.credential);
        } else {
          onError?.('Google Sign-In did not return a credential');
        }
      },
    });
    btnRef.current.innerHTML = '';
    window.google.accounts.id.renderButton(btnRef.current, {
      theme: 'outline',
      size: 'large',
      width: 340,
      text: 'continue_with',
    });
  }, [clientId]);

  if (!checked) return null;

  if (!clientId) {
    return (
      <button
        type="button"
        className="btn btn-secondary"
        style={{ width: '100%' }}
        onClick={() =>
          onError?.('Set GOOGLE_CLIENT_ID in backend/.env to enable Google OAuth 2.0 Sign-In.')
        }
      >
        Continue with Google (OAuth 2.0)
      </button>
    );
  }

  return <div ref={btnRef} style={{ display: 'flex', justifyContent: 'center' }} />;
}
