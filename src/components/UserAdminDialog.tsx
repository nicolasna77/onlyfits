"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import type { Users } from "@/models/User"
import UserForm from "@/components/forms/UserForm"

type EditProfileDialogProps = {
  user: Users
}

export default function UserAdminDialog({ user }: EditProfileDialogProps) {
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
        >
          Edit
        </DropdownMenuItem>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <UserForm onClose={handleClose} defaultValues={user} />
      </DialogContent>
    </Dialog>
  )
}
