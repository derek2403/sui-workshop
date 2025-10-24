'use client';

import { useState, useEffect } from 'react';
import { 
  generateEphemeralKeyPair, 
  getGoogleAuthURL, 
  storage 
} from '@/lib/zklogin/utils';

interface ZkLoginAuthProps {
  onAuthenticated?: (address: string) => void;
}

export default function ZkLoginAuth({ onAuthenticated }: ZkLoginAuthProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [zkLoginAddress, setZkLoginAddress] = useState<string | null>(null);

  useEffect(() => {
    // Check if user is already authenticated
    const savedAddress = storage.loadZkLoginAddress();
    if (savedAddress) {
      setZkLoginAddress(savedAddress);
      onAuthenticated?.(savedAddress);
    }
  }, [onAuthenticated]);

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Step 1: Generate ephemeral key pair
      console.log('Generating ephemeral key pair...');
      const { ephemeralKeyPair, randomness, nonce, maxEpoch } = await generateEphemeralKeyPair();
      
      // Step 2: Save to session storage
      storage.saveEphemeralKeyPair(ephemeralKeyPair);
      storage.saveRandomness(randomness);
      storage.saveMaxEpoch(maxEpoch);
      
      // Step 3: Redirect to Google OAuth
      const authUrl = getGoogleAuthURL(nonce);
      console.log('Redirecting to Google OAuth...');
      window.location.href = authUrl;
    } catch (err) {
      console.error('Error during login:', err);
      setError(err instanceof Error ? err.message : 'Failed to initiate login');
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    storage.clearAll();
    setZkLoginAddress(null);
    window.location.reload();
  };

  const handleReset = () => {
    if (confirm('This will clear all data including your salt. You will lose access to your current zkLogin address. Are you sure?')) {
      storage.clearAllIncludingSalt();
      setZkLoginAddress(null);
      window.location.reload();
    }
  };

  if (zkLoginAddress) {
    return (
      <div className="flex flex-col gap-4 p-6 border border-gray-700 rounded-lg bg-gray-800">
        <div>
          <h3 className="text-lg font-semibold text-white mb-2">Connected</h3>
          <p className="text-sm text-gray-400 break-all">
            Address: <span className="text-blue-400">{zkLoginAddress}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
          >
            Logout
          </button>
          <button
            onClick={handleReset}
            className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors text-sm"
          >
            Reset All Data
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 p-6 border border-gray-700 rounded-lg bg-gray-800">
      <h3 className="text-lg font-semibold text-white">Sign in with zkLogin</h3>
      
      {error && (
        <div className="p-3 bg-red-900/50 border border-red-500 rounded text-red-200 text-sm">
          {error}
        </div>
      )}
      
      <button
        onClick={handleGoogleLogin}
        disabled={isLoading}
        className="flex items-center justify-center gap-2 px-6 py-3 bg-white hover:bg-gray-100 text-gray-900 font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <span>Loading...</span>
        ) : (
          <>
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Sign in with Google
          </>
        )}
      </button>
      
      <p className="text-xs text-gray-400 text-center">
        By signing in, you agree to use zkLogin authentication on Sui Devnet
      </p>
    </div>
  );
}

