import UsersTable from "@/components/UsersTable"
import type { Users } from "@/models/User"
import { getUsers } from "@/services/Users"
import * as React from "react"

const Page = async () => {
  const users = await getUsers()

  if ("error" in users) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-red-600">
          {users.error.message.join(", ")}
        </h1>
      </div>
    )
  }

  const rawData: Users[] = JSON.parse(users.users)
  const data: Users[] = rawData.map((item) =>
    item.toObject ? item.toObject() : item,
  )
  return <UsersTable data={data} />
}

export default Page
