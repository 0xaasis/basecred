import { JsonRpcProvider } from "ethers"

const RPC_URL = "https://base-rpc.publicnode.com"

export async function resolveBaseName(input: string): Promise<string | null> {
  if (typeof input !== "string") return null

  // If input is already an address, return it
  if (input.startsWith("0x") && input.length === 42) return input

  // Only attempt resolution for .eth / .base.eth names
  if (!input.endsWith(".eth") && !input.endsWith(".base.eth")) return null

  const provider = new JsonRpcProvider(RPC_URL)

  try {
    const address = await provider.resolveName(input)
    return address || null
  } catch {
    return null
  }
}
