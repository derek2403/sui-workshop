'use client';

import { useState } from 'react';
import { SuiClient } from '@mysten/sui/client';
import { Transaction } from '@mysten/sui/transactions';
import { getZkLoginSignature } from '@mysten/sui/zklogin';
import { storage, decodeJwt, generateAddressSeed } from '@/lib/zklogin/utils';
import { ZKLOGIN_CONFIG } from '@/lib/zklogin/config';
import type { PartialZkLoginSignature } from '@/lib/zklogin/types';

interface TransactionDemoProps {
  address: string;
}

export default function TransactionDemo({ address }: TransactionDemoProps) {
  const [balance, setBalance] = useState<string | null>(null);
  const [isLoadingBalance, setIsLoadingBalance] = useState(false);
  const [recipientAddress, setRecipientAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [txResult, setTxResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadBalance = async () => {
    setIsLoadingBalance(true);
    setError(null);
    try {
      const client = new SuiClient({ url: ZKLOGIN_CONFIG.FULLNODE_URL });
      const balanceResult = await client.getBalance({ owner: address });
      setBalance((Number(balanceResult.totalBalance) / 1_000_000_000).toFixed(4));
    } catch (err) {
      console.error('Error loading balance:', err);
      setError('Failed to load balance');
    } finally {
      setIsLoadingBalance(false);
    }
  };

  const requestFaucet = async () => {
    setError(null);
    try {
      // Try to request from faucet
      const response = await fetch('https://faucet.devnet.sui.io/gas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          FixedAmountRequest: {
            recipient: address,
          },
        }),
      });

      if (!response.ok) {
        throw new Error('Faucet request failed');
      }

      alert('Test tokens requested! Please wait a few seconds and refresh balance.');
      setTimeout(() => loadBalance(), 3000);
    } catch (err) {
      console.error('Error requesting faucet:', err);
      setError('Failed to request from faucet. You may have exceeded the rate limit. Try the Discord faucet channel.');
    }
  };

  const sendTransaction = async () => {
    if (!recipientAddress || !amount) {
      setError('Please fill in all fields');
      return;
    }

    setIsSending(true);
    setError(null);
    setTxResult(null);

    try {
      // Load required data from storage
      const ephemeralKeyPair = storage.loadEphemeralKeyPair();
      const jwt = storage.loadJwtToken();
      const maxEpoch = storage.loadMaxEpoch();
      const userSalt = storage.loadUserSalt();
      const zkProofStr = sessionStorage.getItem('zk_proof');

      if (!ephemeralKeyPair || !jwt || maxEpoch === null || !userSalt || !zkProofStr) {
        throw new Error('Missing authentication data. Please log in again.');
      }

      const decodedJwt = decodeJwt(jwt);
      const partialZkProof: PartialZkLoginSignature = JSON.parse(zkProofStr);

      // Create transaction
      const client = new SuiClient({ url: ZKLOGIN_CONFIG.FULLNODE_URL });
      const txb = new Transaction();
      txb.setSender(address);

      // Add a transfer
      const [coin] = txb.splitCoins(txb.gas, [BigInt(Math.floor(parseFloat(amount) * 1_000_000_000))]);
      txb.transferObjects([coin], recipientAddress);

      // Sign with ephemeral key
      const { bytes, signature: userSignature } = await txb.sign({
        client,
        signer: ephemeralKeyPair,
      });

      // Generate address seed
      const addressSeed = generateAddressSeed(
        userSalt,
        decodedJwt.sub!,
        decodedJwt.aud as string
      );

      // Assemble zkLogin signature
      const zkLoginSignature = getZkLoginSignature({
        inputs: {
          ...partialZkProof,
          addressSeed,
        },
        maxEpoch,
        userSignature,
      });

      // Execute transaction
      const result = await client.executeTransactionBlock({
        transactionBlock: bytes,
        signature: zkLoginSignature,
      });

      console.log('Transaction result:', result);
      setTxResult(result.digest);
      setRecipientAddress('');
      setAmount('');

      // Refresh balance after transaction
      setTimeout(() => loadBalance(), 2000);
    } catch (err) {
      console.error('Transaction error:', err);
      setError(err instanceof Error ? err.message : 'Transaction failed');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Balance Card */}
      <div className="p-6 border border-gray-700 rounded-lg bg-gray-800">
        <h3 className="text-lg font-semibold text-white mb-4">Wallet Balance</h3>
        
        <div className="flex items-center justify-between mb-4">
          <div>
            {balance !== null ? (
              <p className="text-3xl font-bold text-white">{balance} SUI</p>
            ) : (
              <p className="text-gray-400">Click &quot;Refresh Balance&quot; to load</p>
            )}
          </div>
          <button
            onClick={loadBalance}
            disabled={isLoadingBalance}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50"
          >
            {isLoadingBalance ? 'Loading...' : 'Refresh Balance'}
          </button>
        </div>

        <button
          onClick={requestFaucet}
          className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
        >
          Request Test Tokens from Faucet
        </button>

        <p className="text-xs text-gray-400 mt-2 text-center">
          Running on Sui Devnet
        </p>
      </div>

      {/* Send Transaction Card */}
      <div className="p-6 border border-gray-700 rounded-lg bg-gray-800">
        <h3 className="text-lg font-semibold text-white mb-4">Send SUI</h3>

        {error && (
          <div className="mb-4 p-3 bg-red-900/50 border border-red-500 rounded text-red-200 text-sm">
            {error}
          </div>
        )}

        {txResult && (
          <div className="mb-4 p-3 bg-green-900/50 border border-green-500 rounded text-green-200 text-sm">
            <p className="font-semibold mb-1">Transaction Successful!</p>
            <p className="break-all">
              Digest: <a 
                href={`https://suiscan.xyz/devnet/tx/${txResult}`}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-green-300"
              >
                {txResult}
              </a>
            </p>
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Recipient Address
            </label>
            <input
              type="text"
              value={recipientAddress}
              onChange={(e) => setRecipientAddress(e.target.value)}
              placeholder="0x..."
              className="w-full px-4 py-2 bg-gray-900 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Amount (SUI)
            </label>
            <input
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.1"
              className="w-full px-4 py-2 bg-gray-900 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <button
            onClick={sendTransaction}
            disabled={isSending || !recipientAddress || !amount}
            className="w-full px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSending ? 'Sending...' : 'Send Transaction'}
          </button>
        </div>
      </div>
    </div>
  );
}

