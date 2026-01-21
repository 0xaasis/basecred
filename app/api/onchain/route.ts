import { NextResponse } from "next/server"
import { resolveBaseName } from "../../lib/resolveBaseName"
import { getOnchainData } from "../../lib/getOnchainData"

type ReqBody = { input?: string }

export async function POST(request: Request) {
  try {
    const body: ReqBody = await request.json().catch(() => ({}))
    const input = body.input?.trim()

    if (!input) {
      return NextResponse.json({ error: "No input provided" }, { status: 400 })
    }

    let address: string | null = null
    let type: "wallet" | "basename" | null = null

    if (input.startsWith("0x") && input.length === 42) {
      address = input
      type = "wallet"
    } else {
      // treat as name
      address = await resolveBaseName(input)
      if (!address) {
        return NextResponse.json({ error: "Name resolution failed or not found" }, { status: 400 })
      }
      type = "basename"
    }

    const onchain = await getOnchainData(address)

    return NextResponse.json({ ...onchain, type })
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
