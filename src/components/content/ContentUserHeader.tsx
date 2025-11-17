import AvatarUser from "@/components/AvatarUser"
import { CardDescription, CardTitle } from "@/components/ui/card"
import type { Users } from "@/models/User"
import { Calendar } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { type FunctionComponent } from "react"

type ContentUserHeaderProps = {
  creator: Partial<Users>
  createdAt: string | Date
}

const ContentUserHeader: FunctionComponent<ContentUserHeaderProps> = ({
  creator,
  createdAt,
}) => {
  const pathname = usePathname()
  const isUserPage = pathname.includes("/user/")

  if (isUserPage) {
    return <></>
  }

  
return (
    <div className="flex items-center gap-3">
      <Link href={`/user/${creator._id}`}>
        <AvatarUser user={creator} />
      </Link>
      <div>
        <Link href={`/user/${creator._id}`}>
          <CardTitle className="text-sm font-semibold hover:underline transition-colors">
            {creator.name}
          </CardTitle>
        </Link>
        <CardDescription className="flex items-center gap-1 text-xs">
          <Calendar className="w-3 h-3" />
          {new Date(createdAt).toLocaleDateString("fr-FR", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </CardDescription>
      </div>
    </div>
  )
}

export default ContentUserHeader
