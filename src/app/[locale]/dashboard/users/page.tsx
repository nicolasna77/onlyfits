import UsersTable from "@/components/UsersTable"
import type { Users } from "@/models/User"
import { getUsers } from "@/services/Users"
import * as React from "react"

const Page = async () => {
  const users = await getUsers()

  const rawData: Users[] = JSON.parse(users.users)
  const data = rawData.map((item) => (item.toObject ? item.toObject() : item))
  const fields = data.map((item, index) => ({
    ...item,
    id: index + 1,
  }))
  return <UsersTable data={fields} />
}

export default Page
