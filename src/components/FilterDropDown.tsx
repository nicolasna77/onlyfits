"use client"

import { parseAsString, useQueryState } from "nuqs"
import { FunctionComponent } from "react"

const FilterDropDown: FunctionComponent = () => {
  const [filter, setFilter] = useQueryState(
    "filter",
    parseAsString.withDefault("all").withOptions({ shallow: false }),
  )

  return (
    <div className="md:float-none lg:float-right">
      <select
        id="options"
        value={filter}
        onChange={(event) => setFilter(event.target.value)}
        className="border p-2 rounded"
      >
        <option value="all">Filter </option>
        <option value="image">Image</option>
        <option value="video">Video</option>
        <option value="text">Text</option>
        <option value="pdf">PDF</option>
      </select>
    </div>
  )
}

export default FilterDropDown
