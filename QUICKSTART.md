# Quick Start Guide

Get your Sui zkLogin demo running in 5 minutes!

## 1. Configure Google OAuth (5 minutes)

1. Visit [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Create a new project or select existing one
3. Go to "APIs & Services" > "Credentials"
4. Click "CREATE CREDENTIALS" > "OAuth client ID"
5. Select "Web application"
6. Add this redirect URI: `http://localhost:3000/auth/callback`
7. Copy your Client ID

## 2. Set Environment Variables (1 minute)

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id_here.apps.googleusercontent.com
NEXT_PUBLIC_REDIRECT_URI=http://localhost:3000/auth/callback
NEXT_PUBLIC_FULLNODE_URL=https://fullnode.devnet.sui.io
NEXT_PUBLIC_PROVER_URL=https://prover-dev.mystenlabs.com/v1
NEXT_PUBLIC_SALT_SERVER_URL=https://salt.api.mystenlabs.com/get_salt
```

Replace `your_google_client_id_here` with your actual Client ID from step 1.

## 3. Install & Run (2 minutes)

```bash
# Install dependencies (already done)
npm install

# Start development server
npm run dev
```

Open http://localhost:3000 in your browser.

## 4. Try It Out!

1. Click "Sign in with Google"
2. Complete Google authentication
3. You'll see your zkLogin Sui address
4. Click "Request Test Tokens from Faucet"
5. Wait a few seconds, then click "Refresh Balance"
6. Try sending a transaction!

## Troubleshooting

### "Failed to fetch salt" error
- Normal! The app falls back to a local random salt
- Your address is still secure, just stored locally

### "No JWT token found"
- Make sure you completed the Google OAuth flow
- Try clicking "Reset All Data" and logging in again

### Faucet rate limit
- Wait a few minutes
- Or use Discord: https://discord.gg/sui → #devnet-faucet channel

## Next Steps

- Read [SETUP.md](./SETUP.md) for detailed documentation
- Check the [Sui zkLogin docs](https://docs.sui.io/concepts/cryptography/zklogin)
- Join [Sui Discord](https://discord.gg/sui) for support

---

**Note**: This demo uses Sui Devnet. Tokens have no real value.

