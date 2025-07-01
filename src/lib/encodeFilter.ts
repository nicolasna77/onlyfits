const decodeFilter = (filterValue: string): string[] | "all" => {
  if (filterValue === "all") {
    return "all"
  }
  const decodedFilterValue = decodeURIComponent(filterValue)
  const filterItems = decodedFilterValue
    .split(",")
    .filter((item) => item.length > 0)
  return filterItems
}

const encodeFilter = (items: string[]): string => {
  if (!Array.isArray(items) || items.length === 0) {
    return ""
  }
  const joinedItems = items.join(",")
  return encodeURIComponent(joinedItems)
}

export { decodeFilter, encodeFilter }
