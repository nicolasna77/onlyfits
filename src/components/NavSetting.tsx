import Link from "next/link"

const NavSetting = () => {
  const navlink = {
    "/setting": "General",
    "/setting/billing": "Devenir créateur",
    "/setting/subscription": "Mes abonnement",
    "/setting/plans": "Mes Plans d'abonnement",
  }

  return (
    <nav className="text-sm text-foreground grid gap-4 ">
      {Object.entries(navlink).map(([href, title]) => (
        <Link key={href} href={href} prefetch={false}>
          {title}
        </Link>
      ))}
    </nav>
  )
}

export default NavSetting
