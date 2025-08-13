"use client"

import { DataTable, type schema } from "@/components/data-table"
import type { Users } from "@/models/User"
import type { ColumnDef } from "@tanstack/react-table"
import React, { type FC } from "react"
import type { z } from "zod"

type Props = {
  data: (Users & { id: number })[]
}

// email: string
// name: string
// role: string
// profileImage: string
// bio: string
// bannerImage: string
// emailVerified: boolean
// stripeCustomerId?: string
// stripeAccountId: string

const columns: ColumnDef<z.infer<typeof schema>>[] = [
  {
    id: "drag",
    header: () => null,
    cell: "test",
  },
  {
    accessorKey: "id",
    header: "ID",
    cell: (info) => info.getValue(),
  },
  {
    accessorKey: "name",
    header: "name",
    cell: (name) => name.getValue(),
  },
  {
    accessorKey: "email",
    header: "Email",
    cell: (email) => email.getValue(),
  },
  {
    accessorKey: "role",
    header: "Role",
    cell: (role) => role.getValue(),
  },
  // {
  //   accessorKey: "profileImage",
  //   header: "Profile Image",
  //   cell: (profileImage) => profileImage.getValue(),
  // },
  {
    accessorKey: "bio",
    header: "Bio",
    cell: (bio) => bio.getValue(),
  },
  // {
  //   accessorKey: "bannerImage",
  //   header: "Banner Image",
  //   cell: (bannerImage) => bannerImage.getValue(),
  // },
]
const UsersTable: FC<Props> = ({ data }) => {
  return <DataTable data={data} columns={columns} />
}

export default UsersTable
