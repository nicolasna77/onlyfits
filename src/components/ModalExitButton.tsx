"use client"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"
import { useRouter } from "next/navigation"
import { FunctionComponent } from "react"

interface ModalExitButtonProps {
  onClick: () => void
}

const ModalExitButton: FunctionComponent<ModalExitButtonProps> = () => {
  const router = useRouter()
  return (
    <Button
      variant="ghost"
      size="sm"
      className="h-8 w-8 p-0 rounded-full hover:bg-muted"
      onClick={() => router.back()}
    >
      <X className="h-4 w-4" />
    </Button>
  )
}

export default ModalExitButton
