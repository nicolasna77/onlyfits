import { returnError } from "@/lib/errorHandling"
import { getUserIdFromSession } from "@/lib/getAuthApiHelper"
import Ably from "ably"

// Ensure Vercel doesn't cache the result of this route,
// as otherwise the token request data will eventually become outdated
// and we won't be able to authenticate on client side
export const revalidate = 0

export const GET = async () => {
  try {
    console.log("AblyToken API called")

    if (!process.env.ABLY_API_KEY) {
      console.error("ABLY_API_KEY not found")

      return Response.json(
        { error: "ABLY_API_KEY not configured" },
        { status: 500 },
      )
    }

    const client = new Ably.Rest(process.env.ABLY_API_KEY!)
    console.log("Ably client created")

    const userId = await getUserIdFromSession()
    console.log("User ID from session:", userId)

    if (!userId) {
      return Response.json({ error: "User not authenticated" }, { status: 401 })
    }

    const tokenRequestData = await client.auth.createTokenRequest({
      clientId: `${userId}`,
    })

    console.log("Token request created successfully")

    return Response.json(tokenRequestData)
  } catch (error) {
    console.error("Error in AblyToken API:", error)

    return Response.json(returnError(error), { status: 500 })
  }
}

// Ably client will POST to the authUrl when requesting a token request.
// Support POST as an alias to GET so both methods work.
export const POST = GET
