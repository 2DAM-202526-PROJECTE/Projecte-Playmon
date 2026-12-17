import { useCallback, useSyncExternalStore } from "react";
import { useNavigate } from "react-router-dom";
import { getToken } from "@/api/authApi";
import { desaRetorn } from "@/utils/retornLogin";

function escolta(avisa) {
    window.addEventListener("auth:user-updated", avisa);
    window.addEventListener("storage", avisa); // entrar o sortir des d'una altra pestanya
    return () => {
        window.removeEventListener("auth:user-updated", avisa);
        window.removeEventListener("storage", avisa);
    };
}

/** Token de la sessió actual, o null si és un convidat. Es torna a pintar quan canvia. */
export function useSessio() {
    return useSyncExternalStore(escolta, getToken);
}

/**
 * Porta al login (o al registre) i recorda on tornar després d'entrar.
 *   demanaCompte("/movie/12")
 *   demanaCompte("/movie/12", { registre: true })
 */
export function useDemanaCompte() {
    const navigate = useNavigate();
    return useCallback((retorn, { registre = false } = {}) => {
        desaRetorn(retorn);
        navigate("/login", { state: { registre } });
    }, [navigate]);
}
