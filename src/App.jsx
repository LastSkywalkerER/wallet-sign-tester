import { useMemo, useState } from 'react'
import { verifyMessage } from 'ethers'

const SAMPLE_MESSAGE = `nobu.bank wants you to sign in with your Ethereum account:
0x0000000000000000000000000000000000000000

This is a test statement.

URI: https://nobu.bank/login
Version: 1
Chain ID: 1
Nonce: oNCEHm5jzQU2WvuBB
Issued At: 2026-06-22T12:00:00.000Z
`

export default function App() {
  const [account, setAccount] = useState('')
  const [chainId, setChainId] = useState('')
  const [message, setMessage] = useState(SAMPLE_MESSAGE)
  const [signature, setSignature] = useState('')
  const [recovered, setRecovered] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const hasMetaMask = useMemo(
    () => typeof window !== 'undefined' && !!window.ethereum,
    [],
  )

  const signatureMatches = useMemo(() => {
    if (!recovered || !account) return null
    return recovered.toLowerCase() === account.toLowerCase()
  }, [recovered, account])

  async function connect() {
    setError('')
    if (!hasMetaMask) {
      setError('MetaMask not detected. Install the extension and reload.')
      return
    }
    try {
      setBusy(true)
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      })
      setAccount(accounts[0] ?? '')
      const cid = await window.ethereum.request({ method: 'eth_chainId' })
      setChainId(cid)

      // Reflect live changes from the wallet.
      window.ethereum.on?.('accountsChanged', (accs) =>
        setAccount(accs[0] ?? ''),
      )
      window.ethereum.on?.('chainChanged', (cid) => setChainId(cid))
    } catch (e) {
      setError(e?.message ?? String(e))
    } finally {
      setBusy(false)
    }
  }

  async function sign() {
    setError('')
    setSignature('')
    setRecovered('')
    if (!account) {
      setError('Connect a wallet first.')
      return
    }
    try {
      setBusy(true)
      // EIP-191 personal_sign. params order: [message, address].
      const sig = await window.ethereum.request({
        method: 'personal_sign',
        params: [message, account],
      })
      setSignature(sig)
      // Local sanity check: recover the signer address from the signature.
      setRecovered(verifyMessage(message, sig))
    } catch (e) {
      setError(e?.message ?? String(e))
    } finally {
      setBusy(false)
    }
  }

  function copy(value) {
    navigator.clipboard?.writeText(value)
  }

  return (
    <main className="container">
      <h1>Wallet Sign Tester</h1>
      <p className="subtitle">
        Connect MetaMask, paste a message, and produce an EIP-191{' '}
        <code>personal_sign</code> signature.
      </p>

      <section className="card">
        <div className="row">
          <button onClick={connect} disabled={busy}>
            {account ? 'Reconnect' : 'Connect MetaMask'}
          </button>
          {account && (
            <div className="account">
              <div>
                <span className="label">Account</span>
                <code>{account}</code>
              </div>
              <div>
                <span className="label">Chain ID</span>
                <code>{chainId ? parseInt(chainId, 16) : '—'}</code>
              </div>
            </div>
          )}
        </div>
        {!hasMetaMask && (
          <p className="warn">MetaMask not detected in this browser.</p>
        )}
      </section>

      <section className="card">
        <label className="label" htmlFor="message">
          Message to sign
        </label>
        <textarea
          id="message"
          rows={10}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Paste the challenge message here…"
        />
        <div className="row">
          <button onClick={sign} disabled={busy || !account}>
            Sign message
          </button>
          <button
            className="ghost"
            onClick={() => {
              setMessage('')
              setSignature('')
              setRecovered('')
              setError('')
            }}
            disabled={busy}
          >
            Clear
          </button>
        </div>
      </section>

      {error && <p className="error">{error}</p>}

      {signature && (
        <section className="card">
          <div className="output-head">
            <span className="label">Signature</span>
            <button className="ghost small" onClick={() => copy(signature)}>
              Copy
            </button>
          </div>
          <code className="signature">{signature}</code>

          <div className="output-head">
            <span className="label">Recovered signer</span>
          </div>
          <code>{recovered}</code>

          {signatureMatches !== null && (
            <p className={signatureMatches ? 'ok' : 'error'}>
              {signatureMatches
                ? '✓ Recovered address matches connected account.'
                : '✗ Recovered address does NOT match connected account.'}
            </p>
          )}
        </section>
      )}
    </main>
  )
}
