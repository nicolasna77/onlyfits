import { Button } from "@/components/ui/button"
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
import { Copy, Share2 } from "lucide-react"
import type { FunctionComponent } from "react"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type ShareProfilePopupProps = {
  userId: string
}

const ShareProfilePopup: FunctionComponent<ShareProfilePopupProps> = ({
  userId,
}) => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="icon" variant="outline">
          <Share2 className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="lg:max-w-md">
        <DialogHeader>
          <DialogTitle>Partager le profil</DialogTitle>
          <DialogDescription>
            Quiconque a ce lien pourra voir ce profil.
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center space-x-2">
          <div className="grid flex-1 gap-2">
            <Label htmlFor="link" className="sr-only">
              Lien
            </Label>
            <Input
              id="link"
              defaultValue={`${process.env.NEXT_PUBLIC_APP_URL}/user/${userId}`}
              readOnly
            />
          </div>
          <Button type="submit" size="icon">
            <span className="sr-only">Copier</span>
            <Copy className="w-4 h-4" />
          </Button>
        </div>
        <DialogFooter className="sm:justify-start">
          <DialogClose asChild>
            <Button type="button" variant="secondary">
              Fermer
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default ShareProfilePopup
