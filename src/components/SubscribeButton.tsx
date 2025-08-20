import { Button } from "@/components/ui/button"
import { useTranslations } from "next-intl"
import { type FunctionComponent } from "react"

import { Check } from "lucide-react"

type SubscribeButtonProps = {
  isLoading: boolean
  isSubscribed: boolean
  isSelected: boolean
  handleUnsubscribe: () => void
  handleSubscribe: () => void
}
// Todo: handle all the logic of the callbacks here
const SubscribeButton: FunctionComponent<SubscribeButtonProps> = ({
  isLoading,
  isSubscribed,
  isSelected,
  handleUnsubscribe,
  handleSubscribe,
}) => {
  const t = useTranslations("subscription")
  const tCommon = useTranslations("common")

  if (isLoading) {
    return (
      <Button size="sm" disabled className="w-full">
        {tCommon("loading")}
      </Button>
    )
  }

  if (isSubscribed) {
    return (
      <Button
        size="sm"
        variant="destructive"
        onClick={handleUnsubscribe}
        disabled={isSelected}
        className="w-full"
      >
        {isSelected ? (
          <>
            <Check className="size-4 mr-1" />
            {tCommon("processing")}
          </>
        ) : (
          t("unsubscribe")
        )}
      </Button>
    )
  }

  return (
    <Button
      size="sm"
      onClick={handleSubscribe}
      disabled={isSelected}
      className="w-full"
    >
      {isSelected ? (
        <>
          <Check className="size-4 mr-1" />
          {tCommon("processing")}
        </>
      ) : (
        t("subscribe")
      )}
    </Button>
  )
}

export default SubscribeButton
