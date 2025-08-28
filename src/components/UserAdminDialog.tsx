"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import type { Users } from "@/models/User"
import UserForm from "@/components/forms/UserForm"
import type { z } from "zod"
import type { ApiResponseType } from "@/types/api"
import type { BanType, UpdateType } from "@/types/user"

type Props = {
  user: Users
  variant?: "default" | "destructive"
  label: string
  formFieldList: (
    | {
        name: string
        type: string
        label: string
        options?: undefined
      }
    | {
        name: string
        type: string
        options: readonly { readonly value: string; readonly label: string }[]
        label?: undefined
      }
  )[]
  formSchema: z.ZodObject<z.ZodRawShape, z.UnknownKeysParam, z.ZodTypeAny>
  formSubmit: (formValues: UpdateType | BanType) => ApiResponseType
}

export default function UserAdminDialog({
  user,
  variant,
  label,
  formFieldList,
  formSchema,
  formSubmit,
}: Props) {
  const [open, setOpen] = useState(false)
  const handleClose = () => {
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <DropdownMenuItem
          onSelect={(e) => {
            e.preventDefault()
          }}
          variant={variant}
        >
          {label}
        </DropdownMenuItem>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <UserForm
          onClose={handleClose}
          defaultValues={user}
          formFieldList={formFieldList}
          formSchema={formSchema}
          formSubmit={formSubmit}
        />
      </DialogContent>
    </Dialog>
  )
}
