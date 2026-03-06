const express = require('express');
const app = express();
const PORT = 3000;

// --- CONFIGURATION ---
const OPTIMISM_CHAIN_ID = '0xa'; // Hex for 10
const TOKEN_CONFIG = {
    // Your Custom Token Address
    address: '',
    symbol: 'sUSDC', 
    decimals: 6,
    // The image you want both Sender and Recipient to see
    image: 'https://raw.githubusercontent.com/sakbayeme2015/token-asset/main/0x0b2c639c533813f4aa9d7837caf62653d097ff85.png '
};

app.get('/', (req, res) => {
    res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Transfer ${TOKEN_CONFIG.symbol}</title>
    <style>
        body { font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; display: flex; justify-content: center; align-items: center; min-height: 100vh; background-color: #121212; margin: 0; color: white; }
        .card { background: #1e1e1e; padding: 2.5rem; border-radius: 20px; box-shadow: 0 10px 25px rgba(0,0,0,0.5); text-align: center; width: 400px; border: 1px solid #333; }
        .logo-container { position: relative; width: 90px; height: 90px; margin: 0 auto 1.5rem; }
        .logo { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; border: 4px solid #1e1e1e; box-shadow: 0 0 15px rgba(3, 125, 214, 0.4); background: white; }
        h2 { margin: 0 0 10px; font-weight: 600; letter-spacing: 0.5px; }
        .address-box { background: #2c2c2e; padding: 8px 12px; border-radius: 8px; font-family: monospace; font-size: 11px; color: #aaa; margin-bottom: 25px; word-break: break-all; border: 1px solid #333; }
        
        .input-group { text-align: left; margin-bottom: 15px; }
        label { display: block; font-size: 12px; color: #888; margin-bottom: 6px; margin-left: 4px; }
        input { width: 100%; box-sizing: border-box; padding: 14px; border-radius: 12px; border: 1px solid #444; background: #252525; color: white; font-size: 16px; transition: 0.3s; }
        input:focus { outline: none; border-color: #037dd6; background: #2c2c2e; }

        .btn-main { background: linear-gradient(135deg, #037dd6, #0260a4); color: white; border: none; padding: 16px; font-size: 16px; border-radius: 12px; cursor: pointer; font-weight: bold; width: 100%; margin-top: 10px; transition: transform 0.1s; box-shadow: 0 4px 12px rgba(3, 125, 214, 0.3); }
        .btn-main:active { transform: scale(0.98); }
        
        .btn-secondary { background: transparent; color: #888; border: 1px solid #444; padding: 10px; font-size: 12px; border-radius: 8px; cursor: pointer; width: 100%; margin-top: 10px; }
        .btn-secondary:hover { color: white; border-color: #666; }

        #status { margin-top: 20px; font-size: 13px; min-height: 20px; line-height: 1.4; }
        
        .notification { background: #2d4f30; color: #a5d6a7; padding: 10px; border-radius: 8px; margin-top: 15px; font-size: 12px; display: none; text-align: left; }
    </style>
</head>
<body>
    <div class="card">
        <div class="logo-container">
            <img src="${TOKEN_CONFIG.image}" alt="Token Logo" class="logo">
        </div>
        <h2>Send ${TOKEN_CONFIG.symbol}</h2>
        <div class="address-box">${TOKEN_CONFIG.address}</div>

        <div class="input-group">
            <label>Recipient Address</label>
            <input type="text" id="recipient" placeholder="0x..." autocomplete="off" />
        </div>

        <div class="input-group">
            <label>Amount (${TOKEN_CONFIG.symbol})</label>
            <input type="number" id="amount" placeholder="0.00" step="0.000001" />
        </div>

        <!-- Main Send Button -->
        <button class="btn-main" onclick="handleTransactionFlow()">Review & Send</button>
        
        <!-- Helper to register image -->
        <button class="btn-secondary" onclick="registerTokenImage()">I am the Recipient (Add Logo to Wallet)</button>

        <div id="status"></div>
        
        <div id="recipient-tip" class="notification">
            <strong>Transfer Sent!</strong><br>
            If you own the destination wallet:
            1. Switch MetaMask account to the Recipient.
            2. Click the "I am the Recipient" button above to see the logo there.
        </div>
    </div>

    <script>
        const tokenConfig = {
            address: '${TOKEN_CONFIG.address}',
            symbol: '${TOKEN_CONFIG.symbol}',
            decimals: ${TOKEN_CONFIG.decimals},
            image: '${TOKEN_CONFIG.image}',
            chainId: '${OPTIMISM_CHAIN_ID}'
        };

        const statusDiv = document.getElementById('status');
        const tipDiv = document.getElementById('recipient-tip');

        function setStatus(msg, color) {
            statusDiv.innerText = msg;
            statusDiv.style.color = color || '#ccc';
        }

        async function ensureNetwork() {
            if (typeof window.ethereum === 'undefined') {
                setStatus("MetaMask not found.", "#ff5252");
                return false;
            }
            try {
                await window.ethereum.request({ method: 'eth_requestAccounts' });
                const currentChain = await window.ethereum.request({ method: 'eth_chainId' });
                if (currentChain !== tokenConfig.chainId) {
                    await window.ethereum.request({
                        method: 'wallet_switchEthereumChain',
                        params: [{ chainId: tokenConfig.chainId }],
                    });
                }
                return true;
            } catch (e) {
                setStatus(e.message, "#ff5252");
                return false;
            }
        }

        // 1. ADD LOGO FUNCTION
        // This is the ONLY way to make the image appear in the wallet
        async function registerTokenImage() {
            if (!await ensureNetwork()) return;
            try {
                const wasAdded = await window.ethereum.request({
                    method: 'wallet_watchAsset',
                    params: {
                        type: 'ERC20',
                        options: {
                            address: tokenConfig.address,
                            symbol: tokenConfig.symbol,
                            decimals: tokenConfig.decimals,
                            image: tokenConfig.image,
                        },
                    },
                });
                if (wasAdded) {
                    setStatus("Logo added to current wallet successfully!", "#69f0ae");
                } else {
                    setStatus("Logo addition cancelled.", "#ffd740");
                }
            } catch (error) {
                setStatus(error.message, "#ff5252");
            }
        }

        // 2. TRANSACTION FLOW
        async function handleTransactionFlow() {
            const recipient = document.getElementById('recipient').value;
            const amount = document.getElementById('amount').value;

            if (!recipient || !amount) {
                setStatus("Enter address and amount.", "#ffd740");
                return;
            }

            if (!await ensureNetwork()) return;

            // STEP A: Try to register image for SENDER first (so Review screen looks good)
            // We do this silently; if it fails or exists, we continue to send.
            try {
                await window.ethereum.request({
                    method: 'wallet_watchAsset',
                    params: {
                        type: 'ERC20',
                        options: {
                            address: tokenConfig.address,
                            symbol: tokenConfig.symbol,
                            decimals: tokenConfig.decimals,
                            image: tokenConfig.image,
                        },
                    },
                });
            } catch (e) {
                // Ignore error here, maybe user already added it
                console.log("Token registration skipped or failed, proceeding to send.");
            }

            // STEP B: Construct and Send Transaction
            try {
                setStatus("Please Review in MetaMask...", "#037dd6");

                // Calculate Amount (BigInt)
                const amountWei = BigInt(Math.floor(parseFloat(amount) * Math.pow(10, tokenConfig.decimals)));
                
                // Encode 'transfer(address,uint256)' -> 0xa9059cbb
                const cleanAddress = recipient.replace('0x', '');
                const paddedAddress = cleanAddress.padStart(64, '0');
                const paddedAmount = amountWei.toString(16).padStart(64, '0');
                const data = '0xa9059cbb' + paddedAddress + paddedAmount;

                const txHash = await window.ethereum.request({
                    method: 'eth_sendTransaction',
                    params: [{
                        to: tokenConfig.address, // Contract Address
                        from: window.ethereum.selectedAddress,
                        data: data,
                        value: '0x0'
                    }],
                });

                setStatus("Transaction Sent! Hash: " + txHash.substring(0,20) + "...", "#69f0ae");
                
                // Show instruction for Recipient
                tipDiv.style.display = "block";

            } catch (error) {
                console.error(error);
                setStatus("Transaction failed: " + error.message, "#ff5252");
            }
        }

        // Auto-detect account changes to reset status
        if (window.ethereum) {
            window.ethereum.on('accountsChanged', (accounts) => {
                setStatus("Account switched to " + accounts[0].substring(0,6) + "...", "#fff");
                tipDiv.style.display = "none";
            });
        }
    </script>
</body>
</html>
    `);
});

app.listen(PORT, () => {
    console.log("Server running at http://localhost:" + PORT);
});




