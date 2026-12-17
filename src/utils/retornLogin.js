// On ha de tornar l'usuari després d'iniciar sessió.
const CLAU = "redirectAfterLogin";

export function desaRetorn(path) {
    sessionStorage.setItem(CLAU, path);
}

export function agafaRetorn() {
    const path = sessionStorage.getItem(CLAU);
    sessionStorage.removeItem(CLAU);
    return path || "/";
}

/**
 * El reproductor rep el vídeo per l'estat de la navegació i, sense ell, /watch no sap què
 * posar. Per això, després d'entrar es torna a la fitxa de la pel·lícula o la sèrie.
 */
export function retornDe(location) {
    if (location.pathname !== "/watch") return location.pathname + location.search;
    const { id, media_type } = location.state ?? {};
    return id ? `/${media_type === "tv" ? "tv" : "movie"}/${id}` : "/";
}
