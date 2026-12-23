/** Writes the query of the current page as a new history entry or in place of the current one. */
export function writeQuery(query: string, mode: "push" | "replace") {
  if (query === window.location.search) {
    return;
  }
  const url = window.location.pathname + query;
  if (mode === "push") {
    window.history.pushState(null, "", url);
  } else {
    window.history.replaceState(null, "", url);
  }
}
