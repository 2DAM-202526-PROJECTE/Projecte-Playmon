import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { historialApi } from '@/api/historialApi'
import { isLoggedIn } from '@/api/authApi'
import { useSessio } from '@/hooks/useSessio'

const HistorialContext = createContext(null)

export function HistorialProvider({ children }) {
    const [historial, setHistorial] = useState([])
    const [loading, setLoading] = useState(true)
    const sessio = useSessio()

    const load = useCallback(async () => {
        if (!isLoggedIn()) { setHistorial([]); setLoading(false); return }
        try {
            const data = await historialApi.getAll()
            setHistorial(Array.isArray(data) ? data : [])
        } catch {
            setHistorial([])
        } finally {
            setLoading(false)
        }
    }, [])

    // També quan algú entra o surt: cada sessió només veu les seues dades
    useEffect(() => { setLoading(true); load() }, [load, sessio])

    const addToHistorial = useCallback(async (movie) => {
        if (!isLoggedIn()) return
        const tmdbId = String(movie.id)
        const mediaType = movie.media_type || 'movie'

        setHistorial(prev => {
            const filtered = prev.filter(
                h => !(String(h.tmdb_id) === tmdbId && h.media_type === mediaType)
            )
            return [{ ...movie, tmdb_id: movie.id }, ...filtered]
        })

        try { await historialApi.add(movie) }
        catch { load() }
    }, [load])

    const removeFromHistorial = useCallback(async (tmdbId, mediaType) => {
        setHistorial(prev =>
            prev.filter(h => !(String(h.tmdb_id) === String(tmdbId) && h.media_type === mediaType))
        )
        try { await historialApi.remove(tmdbId, mediaType) }
        catch { load() }
    }, [load])

    return (
        <HistorialContext.Provider value={{ historial, loading, addToHistorial, removeFromHistorial, refresh: load }}>
            {children}
        </HistorialContext.Provider>
    )
}

export function useHistorial() {
    const ctx = useContext(HistorialContext)
    if (!ctx) throw new Error('useHistorial must be used within HistorialProvider')
    return ctx
}
