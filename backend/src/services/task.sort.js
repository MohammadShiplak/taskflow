const SORT_FIELDS = Object.freeze({
  createdAt: "createdAt",
  updatedAt: "updatedAt",
  dueDate: "dueDate",
  priority: "priorityRank",
  title: "title",
});

export function buildTaskSort(sortBy, order) {
  const direction = order === "asc" ? 1 : -1;
  return { [SORT_FIELDS[sortBy]]: direction, _id: direction };
}
