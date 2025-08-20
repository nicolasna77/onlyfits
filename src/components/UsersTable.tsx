"use client"

import { DataTable, type schema } from "@/components/data-table"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import UserAdminDialog from "@/components/UserAdminDialog"
import type { Users } from "@/models/User"
import { IconDotsVertical } from "@tabler/icons-react"
import type { ColumnDef } from "@tanstack/react-table"
import React, { type FC } from "react"
import type { z } from "zod"

type Props = {
  data: Users[]
}

const UsersTable: FC<Props> = ({ data }) => {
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
    {
      accessorKey: "banned",
      header: "Ban",
      cell: (ban) => (ban.getValue() ? "Yes" : "No"),
    },
    {
      accessorKey: "banReason",
      header: "BanReason",
      cell: (banReason) => banReason.getValue(),
    },
    {
      accessorKey: "banExpires",
      header: "BanExpires",
      cell: (banExpires) => banExpires.getValue(),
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
            <UserAdminDialog user={user.row.original as Users} />
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">Ban</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]

  return <DataTable data={data} columns={columns} />
}

export default UsersTable
