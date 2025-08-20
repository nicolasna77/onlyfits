const decodeFilter = (filterValue: string): string => {
  if (!filterValue || filterValue === "all") {
    return "recent"
  }

  return filterValue
}
const encodeFilter = (filter: string): string => {
  if (!filter || filter === "recent") {
    return "recent"
  }

  return filter
}

export { decodeFilter, encodeFilter }
