"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog"
import { Pencil } from "lucide-react"
import EditProfileForm from "@/components/forms/EditProfileForm"

type EditProfileDialogProps = {
  currentUsername: string
}

export default function EditProfileDialog({
  currentUsername,
}: EditProfileDialogProps) {
  const [open, setOpen] = useState(false)

  const handleClose = () => {
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Pencil className="size-4" />
          <span>Modifier</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <EditProfileForm
          currentUsername={currentUsername}
          onClose={handleClose}
        />
      </DialogContent>
    </Dialog>
  )
}
