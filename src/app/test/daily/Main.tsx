"use client"

import { usePaginatedQuery, useQuery } from "convex/react"
import { api } from "../../../../convex/_generated/api"

export default function Main() {
    const r = usePaginatedQuery(api.query.getByAirdatePaginated, {
        airDate: "2025-10-19",
    }, {
        initialNumItems: 5,
    })
    return <div>{JSON.stringify(r)}</div>
}