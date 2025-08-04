"use client"

import {
  MultiSelect,
  MultiSelectContent,
  MultiSelectGroup,
  MultiSelectItem,
  MultiSelectTrigger,
  MultiSelectValue,
} from "@/components/ui/multi-select"
import { decodeFilter, encodeFilter } from "@/lib/encodeFilter"
import { parseAsString, useQueryState } from "nuqs"
import type { FunctionComponent } from "react"

const FilterDropDown: FunctionComponent = () => {
  const [filter, setFilter] = useQueryState(
    "filter",
    parseAsString.withDefault("all").withOptions({ shallow: false }),
  )
  const defaultValues = (() => {
    const decodedFilterValue = decodeFilter(filter)
    if (decodedFilterValue === "all") {
      return []
    }
    return decodedFilterValue
  })()

  return (
    <div className="md:float-none lg:float-right">
      <MultiSelect
        onValuesChange={(value) => setFilter(encodeFilter(value))}
        defaultValues={defaultValues}
      >
        <MultiSelectTrigger className="w-full max-w-[400px]">
          <MultiSelectValue placeholder="Filter..." />
        </MultiSelectTrigger>
        <MultiSelectContent>
          <MultiSelectGroup>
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
