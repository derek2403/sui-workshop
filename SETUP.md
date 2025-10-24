# Sui zkLogin Setup Guide

This guide will help you set up and run the Sui zkLogin demo with Google OAuth authentication.

## Prerequisites

- Node.js 18+ installed
- A Google account
- Access to Google Cloud Console

## Step 1: Configure Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/apis/credentials)

2. Create a new project (or select an existing one)

3. Enable the **Google+ API** for your project:
   - Go to "APIs & Services" > "Library"
   - Search for "Google+ API" 
   - Click "Enable"

4. Create OAuth 2.0 Client ID:
   - Go to "APIs & Services" > "Credentials"
   - Click "CREATE CREDENTIALS" > "OAuth client ID"
   - Choose "Web application" as the application type
   - Give it a name (e.g., "Sui zkLogin Demo")

5. Configure Authorized Redirect URIs:
   - Click "ADD URI" under "Authorized redirect URIs"
   - Add: `http://localhost:3000/auth/callback`
   - For production, also add your production domain callback URL

6. Click "CREATE" and copy your **Client ID**

## Step 2: Set Up Environment Variables

1. Copy the example environment file:
   ```bash
   cp .env.example .env.local
   ```

2. Edit `.env.local` and add your Google Client ID:
   ```env
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id_here.apps.googleusercontent.com
   NEXT_PUBLIC_REDIRECT_URI=http://localhost:3000/auth/callback
   ```

## Step 3: Install Dependencies

```bash
npm install
```

## Step 4: Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## How to Use

1. **Sign In**: Click the "Sign in with Google" button

2. **Authenticate**: Complete the Google OAuth flow

3. **Get Your zkLogin Address**: After authentication, you'll see your derived Sui zkLogin address

4. **Get Test Tokens**: Click "Request Test Tokens from Faucet" to get SUI on Devnet

5. **Send Transactions**: Use the transaction form to send SUI to other addresses

## Important Notes

### Data Storage

- **Ephemeral Keys**: Stored in `sessionStorage` (cleared when browser closes)
- **User Salt**: Stored in `localStorage` (persists across sessions)
- **JWT Token**: Stored in `sessionStorage` (cleared when browser closes)

⚠️ **Warning**: If you clear your browser's `localStorage`, you will lose access to your zkLogin address permanently!

### Network

This demo runs on **Sui Devnet**. The tokens have no real value.

### Rate Limits

The public faucet has rate limits. If you exceed them:
- Wait a few minutes and try again
- Or use the [Discord faucet](https://discord.gg/sui) in the #devnet-faucet channel

### Troubleshooting

**"Failed to fetch salt" error:**
- This is expected as the Mysten Labs salt server requires whitelisting
- The app falls back to generating a local random salt
- For production, you should implement your own salt management backend

**"Missing ephemeral key pair data" error:**
- Your session expired or was cleared
- Click "Reset All Data" and try logging in again

**ZK Proof generation takes too long:**
- The proving service can take 3-10 seconds
- This is normal - zero-knowledge proofs are computationally intensive
- Don't close the browser during proof generation

**Transaction fails:**
- Make sure you have sufficient balance (check with "Refresh Balance")
- Ensure the recipient address is valid
- Check that your ephemeral key hasn't expired

### Production Considerations

For production deployment, you should:

1. **Implement Your Own Salt Server**: 
   - Don't rely on the Mysten Labs salt server for production
   - See the [docs](https://docs.sui.io/concepts/cryptography/zklogin) for salt management options

2. **Use Mainnet**:
   - Update `NEXT_PUBLIC_FULLNODE_URL` to Mainnet RPC
   - Update prover URL to Mainnet prover (requires approval from Mysten Labs)
   - Or run your own prover service using Docker

3. **Secure Your OAuth Client**:
   - Add production redirect URIs
   - Consider using a backend to handle OAuth flow for additional security
   - Never expose Client Secrets in frontend code

4. **Update Redirect URIs**:
   - Add your production domain to Google OAuth authorized redirect URIs
   - Update `NEXT_PUBLIC_REDIRECT_URI` environment variable

## Architecture

### Flow

1. User clicks "Sign in with Google"
2. App generates ephemeral key pair and nonce
3. User redirected to Google OAuth
4. Google returns JWT token in callback
5. App derives zkLogin address from JWT + salt
6. App requests zero-knowledge proof from prover
7. User can now sign transactions with ephemeral key + ZK proof

### Key Components

- **lib/zklogin/utils.ts**: Core zkLogin utility functions
- **lib/zklogin/config.ts**: Configuration and environment variables
- **components/zklogin-auth.tsx**: Authentication UI component
- **components/transaction-demo.tsx**: Transaction sending UI
- **app/auth/callback/page.tsx**: OAuth callback handler

## Resources

- [Sui zkLogin Documentation](https://docs.sui.io/concepts/cryptography/zklogin)
- [Sui TypeScript SDK](https://sdk.mystenlabs.com/typescript)
- [Google OAuth Setup](https://developers.google.com/identity/protocols/oauth2)
- [Sui Discord](https://discord.gg/sui)

## Support

If you encounter issues:
1. Check the browser console for detailed error messages
2. Verify your Google OAuth configuration
3. Ensure environment variables are set correctly
4. Ask for help in the Sui Discord #dev-help channel

