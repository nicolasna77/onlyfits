import { returnError } from "@/lib/errorHandling"
import { getUserIdFromSession } from "@/lib/getAuthApiHelper"
import Ably from "ably"

// Ensure Vercel doesn't cache the result of this route,
// as otherwise the token request data will eventually become outdated
// and we won't be able to authenticate on client side
export const revalidate = 0

export const GET = async () => {
  try {
    const client = new Ably.Rest(process.env.ABLY_API_KEY!)
    const userId = await getUserIdFromSession()

    const tokenRequestData = await client.auth.createTokenRequest({
      clientId: `${userId}`,
    })
    // eslint-disable-next-line capitalized-comments
    // console.log(`Request: ${JSON.stringify(tokenRequestData)}`)
    return Response.json(tokenRequestData)
  } catch (error) {
    return Response.json(returnError(error))
  }
}
