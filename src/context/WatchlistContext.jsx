import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { watchlistApi } from '@/api/watchlistApi'
import { isLoggedIn } from '@/api/authApi'
import { useSessio } from '@/hooks/useSessio'

const WatchlistContext = createContext(null)

export function WatchlistProvider({ children }) {
    const [watchlist, setWatchlist] = useState([])
    const [loading, setLoading] = useState(true)
    const sessio = useSessio()

    const load = useCallback(async () => {
        if (!isLoggedIn()) { setWatchlist([]); setLoading(false); return }
        try {
            const data = await watchlistApi.getAll()
            setWatchlist(Array.isArray(data) ? data : [])
        } catch {
            setWatchlist([])
        } finally {
            setLoading(false)
        }
    }, [])

    // També quan algú entra o surt: cada sessió només veu les seues dades
    useEffect(() => { setLoading(true); load() }, [load, sessio])

    const isInList = useCallback((tmdbId) => {
        if (!tmdbId) return false
        return watchlist.some(f => String(f.tmdb_id) === String(tmdbId) || String(f.id) === String(tmdbId))
    }, [watchlist])

    const toggleWatchlist = useCallback(async (movie) => {
        const tmdbId = movie.id
        const mediaType = movie.media_type || 'movie'
        if (isInList(tmdbId)) {
            setWatchlist(prev => prev.filter(f => String(f.tmdb_id) !== String(tmdbId) && String(f.id) !== String(tmdbId)))
            try { await watchlistApi.remove(tmdbId, mediaType) }
            catch { load() }
        } else {
            const optimistic = { ...movie, tmdb_id: tmdbId }
            setWatchlist(prev => [...prev, optimistic])
            try { await watchlistApi.add(movie) }
            catch { load() }
        }
    }, [isInList, load])

    return (
        <WatchlistContext.Provider value={{ watchlist, loading, isInList, toggleWatchlist, refresh: load }}>
            {children}
        </WatchlistContext.Provider>
    )
}

export function useWatchlist() {
    const ctx = useContext(WatchlistContext)
    if (!ctx) throw new Error('useWatchlist must be used within WatchlistProvider')
    return ctx
}
