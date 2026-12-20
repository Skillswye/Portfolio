import { useEffect } from 'react'

// Per-route <title>. index.html carries the homepage title for crawlers that
// don't run JS; each page sets its own once it mounts.
export default function useDocumentTitle(title) {
  useEffect(() => {
    if (title) document.title = title
  }, [title])
}
