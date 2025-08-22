"use client"

import { type ReactNode, useState } from "react"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"

type DialogFormProps = {
  trigger: ReactNode
  title: string
  description?: string
  children: (props: { onClose: () => void }) => ReactNode
  maxWidth?: "sm" | "md" | "lg" | "xl"
  onSubmit?: () => void | Promise<void>
  loading?: boolean
  submitText?: string
  cancelText?: string
}

const DialogForm = ({
  trigger,
  title,
  description,
  children,
  maxWidth = "md",
  onSubmit,
  loading = false,
  submitText = "Sauvegarder",
  cancelText = "Annuler",
}: DialogFormProps) => {
  const [open, setOpen] = useState(false)
  const handleClose = () => {
    setOpen(false)
  }
  const handleSubmit = async () => {
    if (onSubmit) {
      await onSubmit()
    }
  }
  const maxWidthClasses = {
    sm: "sm:max-w-sm",
    md: "sm:max-w-md",
    lg: "sm:max-w-lg",
    xl: "sm:max-w-xl",
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>

      <DialogContent className={maxWidthClasses[maxWidth]}>
        <DialogHeader className="contents space-y-0 text-left">
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        {description && (
          <DialogDescription className="sr-only">
            {description}
          </DialogDescription>
        )}

        {children({ onClose: handleClose })}

        <DialogFooter className="border-t px-6 py-4">
          <DialogClose asChild>
            <Button type="button" variant="outline" disabled={loading}>
              {cancelText}
            </Button>
          </DialogClose>

          {onSubmit && (
            <Button type="button" onClick={handleSubmit} disabled={loading}>
              {loading && <Loader2 className="size-4 mr-2 animate-spin" />}
              {submitText}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default DialogForm
