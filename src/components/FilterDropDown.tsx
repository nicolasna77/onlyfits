"use client"

import { parseAsString, useQueryState } from "nuqs"
import { FunctionComponent } from "react"
import {
  Select,
  SelectContent,
  SelectValue,
  SelectTrigger,
  SelectItem,
} from "./ui/select"

const FilterDropDown: FunctionComponent = () => {
  const [filter, setFilter] = useQueryState(
    "filter",
    parseAsString.withDefault("all").withOptions({ shallow: false }),
  )

  return (
    <div className="md:float-none lg:float-right">
      <Select value={filter} onValueChange={(value) => setFilter(value)}>
        <SelectTrigger>
          <SelectValue placeholder="Filter" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Filter </SelectItem>
          <SelectItem value="image">Image</SelectItem>
          <SelectItem value="video">Video</SelectItem>
          <SelectItem value="text">Text</SelectItem>
          <SelectItem value="pdf">PDF</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}

export default FilterDropDown
