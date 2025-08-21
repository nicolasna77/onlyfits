import type { ReactNode } from "react"

type AsideWrapperProps = {
  children?: ReactNode
  className?: string
  position?: "left" | "right"
}

const AsideWrapper = ({
  children,
  className = "",
  position = "right",
}: AsideWrapperProps) => {
  const baseClasses = "hidden lg:block w-1/4 sticky top-20 self-start"
  const positionClasses = position === "left" ? "space-y-4 mb-4" : ""

  return (
    <aside className={`${baseClasses} ${positionClasses} ${className}`}>
      {position === "right" ? (
        <div className="space-y-6">{children}</div>
      ) : (
        children
      )}
    </aside>
  )
}

export default AsideWrapper
