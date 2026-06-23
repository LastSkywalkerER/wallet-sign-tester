# wallet-sign-tester

Minimal React (Vite) UI for testing **EIP-191 message signing** with a connected
MetaMask wallet. No backend, no API calls — paste a message, sign it, get the
signature.

This is a standalone test sandbox (not a production `nobu-*` service). It exists
to produce the `signature` you would feed into the platform's
`POST .../auth/verify` endpoint by hand.

## What it does

1. **Connect MetaMask** — `eth_requestAccounts`, shows the active account and chain id.
2. **Paste a message** — e.g. the EIP-4361 challenge `message` returned by
   `POST .../auth/challenge`.
3. **Sign** — calls `personal_sign` (`params: [message, address]`).
4. **Verify locally** — recovers the signer with `ethers.verifyMessage` and checks
   it matches the connected account.

## Run locally

```bash
cd wallet-sign-tester
npm install
npm run dev
```

Open http://localhost:5180 in a browser with the MetaMask extension installed.

## Docker (Dokploy)

Build for **linux/amd64** (Dokploy server architecture):

```bash
docker buildx build --platform linux/amd64 -t lastskywalkerer/wallet-sign-tester:latest --push .
```

Deploy script: `docs/dokploy/scripts/deploy-wallet-sign-tester.sh`

Live URL: http://wallet-sign-tester.blockchain-core-group.com/

## Notes

- Only the signing step touches the wallet. Everything else (the message text)
  is yours to paste in.
- The recovered-signer check is a client-side sanity check; the platform still
  verifies the signature server-side.
