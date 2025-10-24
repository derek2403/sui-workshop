'use client';

import { useState } from 'react';
import ZkLoginAuth from '@/components/zklogin-auth';
import TransactionDemo from '@/components/transaction-demo';

export default function Home() {
  const [authenticatedAddress, setAuthenticatedAddress] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-4xl mx-auto p-8">
        {/* Header */}
        <header className="mb-12 text-center">
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
            Sui zkLogin Demo
          </h1>
          <p className="text-gray-400">
            Authenticate with Google OAuth and interact with Sui blockchain
          </p>
        </header>

        {/* Main Content */}
        <div className="space-y-8">
          {/* Authentication Section */}
          <section>
            <h2 className="text-2xl font-semibold mb-4">Authentication</h2>
            <ZkLoginAuth onAuthenticated={setAuthenticatedAddress} />
          </section>

          {/* Transaction Section - Only shown when authenticated */}
          {authenticatedAddress && (
            <section>
              <h2 className="text-2xl font-semibold mb-4">Transactions</h2>
              <TransactionDemo address={authenticatedAddress} />
            </section>
          )}

          {/* Information Section */}
          <section className="p-6 border border-gray-700 rounded-lg bg-gray-800/50">
            <h3 className="text-xl font-semibold mb-4">How it works</h3>
            <ol className="space-y-3 text-gray-300">
              <li className="flex gap-2">
                <span className="font-bold text-blue-500">1.</span>
                <span>Click &quot;Sign in with Google&quot; to start OAuth flow</span>
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-blue-500">2.</span>
                <span>Complete Google authentication</span>
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-blue-500">3.</span>
                <span>Your zkLogin Sui address is derived from your Google account</span>
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-blue-500">4.</span>
                <span>Request test tokens from the faucet</span>
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-blue-500">5.</span>
                <span>Send transactions using zero-knowledge proofs</span>
              </li>
            </ol>

            <div className="mt-6 p-4 bg-yellow-900/30 border border-yellow-700 rounded">
              <h4 className="font-semibold text-yellow-500 mb-2">⚠️ Important Notes:</h4>
              <ul className="space-y-2 text-sm text-yellow-200">
                <li>• This demo runs on Sui Devnet - tokens have no real value</li>
                <li>• Your salt is stored in browser localStorage - don&apos;t clear it or you&apos;ll lose access</li>
                <li>• Ephemeral keys are stored in sessionStorage and expire when you close the browser</li>
                <li>• Make sure to configure your Google OAuth Client ID in .env.local</li>
              </ul>
            </div>
          </section>

          {/* Setup Instructions */}
          <section className="p-6 border border-gray-700 rounded-lg bg-gray-800/50">
            <h3 className="text-xl font-semibold mb-4">Setup Instructions</h3>
            <div className="space-y-4 text-gray-300 text-sm">
              <div>
                <h4 className="font-semibold text-white mb-2">1. Configure Google OAuth</h4>
                <p className="mb-2">Go to <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener noreferrer" className="text-blue-400 underline">Google Cloud Console</a></p>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Create OAuth 2.0 Client ID</li>
                  <li>Set authorized redirect URI: <code className="bg-gray-900 px-2 py-1 rounded">http://localhost:3000/auth/callback</code></li>
                  <li>Copy your Client ID</li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-white mb-2">2. Update Environment Variables</h4>
                <p className="mb-2">Edit <code className="bg-gray-900 px-2 py-1 rounded">.env.local</code> file:</p>
                <pre className="bg-gray-900 p-3 rounded overflow-x-auto">
                  <code>{`NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_client_id_here
NEXT_PUBLIC_REDIRECT_URI=http://localhost:3000/auth/callback`}</code>
                </pre>
              </div>

              <div>
                <h4 className="font-semibold text-white mb-2">3. Restart Development Server</h4>
                <pre className="bg-gray-900 p-3 rounded">
                  <code>npm run dev</code>
                </pre>
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <footer className="mt-12 pt-8 border-t border-gray-800 text-center text-gray-500 text-sm">
          <p>Built with Next.js and Sui zkLogin</p>
          <p className="mt-2">
            Learn more at{' '}
            <a 
              href="https://docs.sui.io/concepts/cryptography/zklogin" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-blue-400 hover:underline"
            >
              Sui Documentation
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}
