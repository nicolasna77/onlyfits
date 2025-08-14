import UsersTable from "@/components/UsersTable"
import type { Users } from "@/models/User"
import { getUsers } from "@/services/Users"
import * as React from "react"

const Page = async () => {
  const users = await getUsers()

  const rawData: Users[] = JSON.parse(users.users)
  const data: Users[] = rawData.map((item) =>
    item.toObject ? item.toObject() : item,
  )
  return <UsersTable data={data} />
}

export default Page
