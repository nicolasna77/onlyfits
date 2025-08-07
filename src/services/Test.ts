"use server"

export const test = async () => {
  console.log("🚀 Server action 'test' called at:", new Date().toISOString())
  return { success: true, message: "Test server action executed successfully" }
}
