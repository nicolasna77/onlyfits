"use client"
import { Dialog, DialogContent, DialogOverlay } from "@/components/ui/dialog"
import { useRouter } from "next/navigation"
import type { FunctionComponent } from "react"

type ModalProps = {
  children: React.ReactNode
}

const Modal: FunctionComponent<ModalProps> = ({ children }) => {
  const router = useRouter()
  const handleOpenChange = () => {
    router.back()
  }

  return (
    <Dialog defaultOpen={true} open={true} onOpenChange={handleOpenChange}>
      <DialogOverlay>
        <DialogContent className="overflow-y-hidden">{children}</DialogContent>
      </DialogOverlay>
    </Dialog>
  )
}

export default Modal
