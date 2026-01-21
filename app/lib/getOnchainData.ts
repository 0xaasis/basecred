import { JsonRpcProvider } from "ethers"

const RPC_URL = "https://base-rpc.publicnode.com"

export interface OnchainData {
  address: string
  txCount: number
  blockRange: number
}

export async function getOnchainData(address: string): Promise<OnchainData> {
  const provider = new JsonRpcProvider(RPC_URL)

  try {
    // Get transaction count
    const txCount = await provider.getTransactionCount(address)
    const txCountNum = typeof txCount === "bigint" ? Number(txCount) : txCount

    // Get current block
    const currentBlock = await provider.getBlockNumber()

    // Estimate blockRange using heuristic:
    // - Assume ~12 sec per block on Base
    // - More txs likely means older wallet
    // - Use binary search approach: assume avg 1 tx every 100-200 blocks
    // This is a heuristic since we can't query full history efficiently
    let blockRange = 0

    if (txCountNum === 0) {
      blockRange = 0 // New wallet, no activity
    } else if (txCountNum < 5) {
      // Very few txs - likely recent
      blockRange = Math.min(currentBlock, 5000)
    } else if (txCountNum < 20) {
      // Few txs - estimate 200-500 blocks span
      blockRange = Math.min(currentBlock, txCountNum * 150)
    } else if (txCountNum < 100) {
      // Moderate txs - estimate wider span
      blockRange = Math.min(currentBlock, txCountNum * 200)
    } else {
      // High activity - estimate very old wallet
      blockRange = Math.min(currentBlock, txCountNum * 300)
    }

    return {
      address,
      txCount: txCountNum,
      blockRange: Math.max(1, blockRange),
    }
  } catch (err) {
    throw err
  }
}
