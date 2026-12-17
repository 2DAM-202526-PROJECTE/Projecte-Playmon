import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { HiBookmark, HiPlayCircle, HiStar, HiUserCircle } from "react-icons/hi2";
import { useDemanaCompte } from "@/hooks/useSessio";

const AVANTATGES = [
    { Icon: HiPlayCircle, text: "Reprodueix pel·lícules i sèries" },
    { Icon: HiStar, text: "Desa favorits i llistes" },
    { Icon: HiBookmark, text: "Continua on ho vas deixar" },
];

/** Menú de la capçalera quan no hi ha sessió. Ocupa el lloc del ProfileDropdown. */
export default function MenuConvidat() {
    const navigate = useNavigate();
    const location = useLocation();
    const demanaCompte = useDemanaCompte();
    const [obert, setObert] = useState(false);
    const ref = useRef(null);
    const botoRef = useRef(null);
    const tancarRef = useRef(null);

    useEffect(() => {
        if (!obert) return;
        const onPointerDown = (e) => { if (!ref.current?.contains(e.target)) setObert(false); };
        const onKey = (e) => {
            if (e.key !== "Escape") return;
            setObert(false);
            botoRef.current?.focus();
        };
        window.addEventListener("pointerdown", onPointerDown);
        window.addEventListener("keydown", onKey);
        return () => {
            window.removeEventListener("pointerdown", onPointerDown);
            window.removeEventListener("keydown", onKey);
        };
    }, [obert]);

    useEffect(() => () => window.clearTimeout(tancarRef.current), []);

    // Amb ratolí s'obre en passar-hi per sobre, com el menú del perfil; amb el dit, en tocar-lo.
    const entra = (e) => {
        if (e.pointerType !== "mouse") return;
        window.clearTimeout(tancarRef.current);
        setObert(true);
    };
    const surt = (e) => {
        if (e.pointerType !== "mouse") return;
        window.clearTimeout(tancarRef.current);
        tancarRef.current = window.setTimeout(() => setObert(false), 140);
    };
    // Amb ratolí ja és obert quan es clica: si el clic el tanqués, semblaria que no funciona.
    const clic = (e) => {
        const ratoli = e.nativeEvent.pointerType === "mouse";
        setObert((o) => ratoli || !o);
    };

    const retorn = location.pathname + location.search;

    return (
        <div ref={ref} className="relative z-[100]" onPointerEnter={entra} onPointerLeave={surt}>
            <button
                ref={botoRef}
                type="button"
                aria-expanded={obert}
                aria-controls="menu-convidat"
                onClick={clic}
                className="flex items-center gap-2 rounded-full px-3 py-1.5 text-white hover:bg-white/5 transition-all ring-1 ring-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#CC8400]"
            >
                <span className="hidden sm:block text-sm font-semibold whitespace-nowrap">Iniciar sessió</span>
                <HiUserCircle className="h-8 w-8 text-white/70" aria-hidden="true" />
                <span className="hidden sm:block text-white/60" aria-hidden="true">▾</span>
                <span className="sr-only sm:hidden">Iniciar sessió o registrar-se</span>
            </button>

            {/* `invisible` quan és tancat: així el teclat no hi entra */}
            <div
                id="menu-convidat"
                className={[
                    "absolute right-0 top-[110%] w-72 max-w-[calc(100vw-3rem)] overflow-hidden rounded-2xl",
                    "bg-[#121212] shadow-[0_20px_60px_rgba(0,0,0,0.9)] border border-white/10",
                    "origin-top-right transition-all duration-300 ease-out",
                    obert ? "visible opacity-100 translate-y-0 scale-100" : "invisible opacity-0 translate-y-2 scale-95",
                ].join(" ")}
            >
                <div className="px-5 pt-5 pb-4 border-b border-white/10">
                    <p className="text-white font-bold text-base">Benvingut a Playmon</p>
                    <p className="text-white/50 text-xs mt-1">Amb un compte pots fer més coses:</p>
                    <ul className="mt-3 space-y-2">
                        {AVANTATGES.map((a) => (
                            <li key={a.text} className="flex items-center gap-2.5 text-sm text-white/75">
                                <a.Icon className="text-[#CC8400] text-base flex-shrink-0" aria-hidden="true" />
                                {a.text}
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="p-4 flex flex-col gap-2.5">
                    <button
                        type="button"
                        onClick={() => demanaCompte(retorn)}
                        className="w-full rounded-xl py-2.5 text-sm font-bold text-black bg-gradient-to-r from-[#CC8400] to-[#E65100] hover:brightness-110 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                        Iniciar sessió
                    </button>
                    <button
                        type="button"
                        onClick={() => demanaCompte(retorn, { registre: true })}
                        className="w-full rounded-xl py-2.5 text-sm font-bold text-white bg-white/5 border border-white/15 hover:bg-white/10 hover:border-[#CC8400]/60 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#CC8400]"
                    >
                        Registrar-se
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate("/oblidat-contrasenya")}
                        className="pt-1 text-xs text-white/50 hover:text-[#CC8400] transition focus:outline-none focus-visible:text-[#CC8400]"
                    >
                        Has oblidat la contrasenya?
                    </button>
                </div>
            </div>
        </div>
    );
}
