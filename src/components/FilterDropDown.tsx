"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { parseAsString, useQueryState } from "nuqs"
import type { FunctionComponent } from "react"

const FilterDropDown: FunctionComponent = () => {
  const [filter, setFilter] = useQueryState(
    "filter",
    parseAsString.withDefault("recent").withOptions({ shallow: false }),
  )

  return (
    <div className="md:float-none lg:float-right">
      <Select
        value={filter}
        onValueChange={setFilter}
      >
        <SelectTrigger className="w-full max-w-[200px]">
          <SelectValue placeholder="Trier par..." />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="recent">Plus récent</SelectItem>
          <SelectItem value="oldest">Plus ancien</SelectItem>
          <SelectItem value="popular">Plus populaire</SelectItem>
          <SelectItem value="most_liked">Plus aimé</SelectItem>
          <SelectItem value="most_commented">Plus commenté</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}

export default FilterDropDown
