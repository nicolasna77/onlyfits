import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { Users } from "@/models/User"
import type { User } from "better-auth"
import { Bookmark, Edit, MoreVertical, Trash2 } from "lucide-react"
import { useMemo, useTransition, type FunctionComponent } from "react"

type ContentButtonsHeaderProps = {
  postId: string
  creator: Partial<Users>
  userSession?: User
  onDelete: (postId: string) => void
  onEdit: () => void
}

const ContentButtonsHeader: FunctionComponent<ContentButtonsHeaderProps> = ({
  postId,
  creator,
  userSession,
  onDelete,
  onEdit,
}) => {
  const isAuthor = useMemo(
    () =>
      userSession?.id && creator
        ? userSession.id ===
          (creator._id?.toString() ||
            creator.id?.toString() ||
            creator.toString())
        : false,
    [userSession?.id, creator],
  )

  const [isPending, startTransition] = useTransition()
  const handleDeleteContent = () => {
    if (confirm("Êtes-vous sûr de vouloir supprimer ce contenu ?")) {
      startTransition(async () => {
        // Optimistic UI update - hide content immediately

        try {
          onDelete(postId)
        } catch (error) {
          console.error("Error deleting content:", error)
          alert("Erreur lors de la suppression du contenu")
        }
      })
    }
  }

  if (!isAuthor) {
    return <></>
  }

  return (
    <div className="flex items-center gap-2">
      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
        <Bookmark className="w-4 h-4" />
      </Button>
      {isAuthor ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
              <MoreVertical className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onEdit}>
              <Edit className="w-4 h-4 mr-2" />
              Modifier
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={handleDeleteContent}
              disabled={isPending}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              {isPending ? "Suppression..." : "Supprimer"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </div>
  )
}

export default ContentButtonsHeader
