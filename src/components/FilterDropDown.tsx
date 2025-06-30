"use client"

import {
  MultiSelect,
  MultiSelectContent,
  MultiSelectGroup,
  MultiSelectItem,
  MultiSelectTrigger,
  MultiSelectValue,
} from "@/components/ui/multi-select"
import { parseAsString, useQueryState } from "nuqs"
import { FunctionComponent } from "react"

const FilterDropDown: FunctionComponent = () => {
  const [filter, setFilter] = useQueryState(
    "filter",
    parseAsString.withDefault("all").withOptions({ shallow: false }),
  )

  const formatFilter = (items: string[]): string => {
    if (!Array.isArray(items) || items.length === 0) {
      return ""
    }
    const joinedItems = items.join(",")
    return encodeURIComponent(joinedItems)
  }

  return (
    <div className="md:float-none lg:float-right">
      <MultiSelect onValuesChange={(value) => setFilter(formatFilter(value))}>
        <MultiSelectTrigger className="w-full max-w-[400px]">
          <MultiSelectValue placeholder="Select frameworks..." />
        </MultiSelectTrigger>
        <MultiSelectContent>
          <MultiSelectGroup>
            <MultiSelectItem value="all">Filter </MultiSelectItem>
            <MultiSelectItem value="image">Image</MultiSelectItem>
            <MultiSelectItem value="video">Video</MultiSelectItem>
            <MultiSelectItem value="text">Text</MultiSelectItem>
            <MultiSelectItem value="pdf">PDF</MultiSelectItem>
          </MultiSelectGroup>
        </MultiSelectContent>
      </MultiSelect>
    </div>
  )
}

export default FilterDropDown
