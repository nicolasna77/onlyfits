"use client"

import { DataTable, type schema } from "@/components/data-table"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import UserAdminDialog from "@/components/UserAdminDialog"
import type { Users } from "@/models/User"
import { updateUserById } from "@/server/controller/user.controller"
import { banUserById } from "@/services/Users"
import type { BanType, UpdateType } from "@/types/user"
import { IconDotsVertical } from "@tabler/icons-react"
import type { ColumnDef } from "@tanstack/react-table"
import { type FC } from "react"
import { z } from "zod"

const roleOption = [
  { value: "USER", label: "User" },
  { value: "ADMIN", label: "User" },
] as const
const banOption = [
  { value: "oneDay", label: "1 jour" },
  { value: "threeDay", label: "3 jours" },
  { value: "week", label: "1 semaine" },
  { value: "month", label: "1 mois" },
  { value: "year", label: "1 ans" },
  { value: "forever", label: "Toujours" },
] as const
const formEditFieldList = [
  { name: "name", type: "text", label: "Name" },
  { name: "email", type: "email", label: "Email" },
  { name: "role", type: "select", options: roleOption },
]
const formBanFieldList = [
  {
    name: "duration",
    type: "select",
    options: banOption,
  },
]
const formEditSchema = z.object({
  email: z.string().email("Email invalide").optional(),
  name: z
    .string()
    .min(1, "Le nom est requis")
    .max(50, "Le nom est trop long")
    .optional(),
  role: z.string(),
})
const formBanSchema = z.object({
  ban: z.string(),
})

type Props = {
  data: Users[]
}

const getAccountStatus = (banned: boolean, banExpires: Date | null) => {
  if (banned) {
    return "Banned"
  }

  
return "Active"
}// eslint-disable-next-line max-lines-per-function
const UsersTable: FC<Props> = ({ data }) => {
  const columns: ColumnDef<z.infer<typeof schema>>[] = [
    {
      accessorKey: "role",
      header: "Role",
      cell: (role) => role.getValue(),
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
      accessorKey: "accountStatus",
      header: "Status",
      cell: ({ row }) => {
        const isCurrentlyBanned = row.original.banned
        const reason = row.original.banReason
        const expires = row.original.banExpires

        if (isCurrentlyBanned && reason && expires) {
          return `Banned until ${new Date(expires).toLocaleDateString()}, reason: ${reason}`
        }

        if (row.original.numberOfBans && row.original.numberOfBans > 0) {
          return `Banned a total of ${row.original.numberOfBans} times`
        }

        
return "Account active"
      },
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
    {
      accessorKey: "bannerImage",
      header: "Banner Image",
      cell: (bannerImage) => bannerImage.getValue(),
    },
    // {
    //   accessorKey: "_id",
    //   id: "actions",
    //   cell: ({ getValue }) => (
    //     <div
    //       onClick={() => deleteUserById(getValue() as string)}
    //       className="flex items-center gap-2"
    //     >
    //       <Button variant="destructive" size="sm">
    //         Delete
    //       </Button>
    //     </div>
    //   ),
    // },
    {
      id: "actions",
      cell: (user) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="data-[state=open]:bg-muted text-muted-foreground flex size-8"
              size="icon"
            >
              <IconDotsVertical />
              <span className="sr-only">Open menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-32">
            <UserAdminDialog
              formFieldList={formEditFieldList}
              formSchema={formEditSchema}
              user={user.row.original as Users}
              label="Edit"
              formSubmit={(formValues) =>
                updateUserById(user.row.original._id, formValues as UpdateType)
              }
            />
            <DropdownMenuSeparator />
            <UserAdminDialog
              user={user.row.original as Users}
              variant="destructive"
              label="Ban"
              formFieldList={formBanFieldList}
              formSchema={formBanSchema}
              formSubmit={(formValues) =>
                banUserById(user.row.original._id, formValues as BanType)
              }
            />
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]

  return <DataTable data={data} columns={columns} />
}

export default UsersTable
