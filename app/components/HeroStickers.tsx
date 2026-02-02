"use client"

import { useMemo, useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useMotionTemplate } from "framer-motion";


function useIsMobile(breakpointPx = 768) {
    const [isMobile, setIsMobile] = useState(false);



    useEffect(() => {
        const mq = window.matchMedia(`(max-width: ${breakpointPx - 1}px)`);
        const onChange = () => setIsMobile(mq.matches);
        onChange();
        mq.addEventListener?.("change", onChange);
        return () => mq.removeEventListener?.("change", onChange);
    }, [breakpointPx]);

    return isMobile;
}

/**
 * Hero точно в стиле скрина:
 * - темный фон + grid
 * - стек карточек в центре
 * - draggable sticker-элементы вокруг
 *
 * Подставь свои PNG/WebP в stickers[].src
 */

type Sticker = {
    id: string;
    label?: string;
    src: string; // путь к картинке
    alt: string;
    w: number; // px
    h: number; // px
    x: number; // initial left (px)
    y: number; // initial top (px)
    rotate: number; // deg
};

export function HeroStickers() {
    const boundsRef = useRef<HTMLDivElement>(null!);
    const heroRef = useRef<HTMLElement>(null);
    const [showCursor, setShowCursor] = useState(false);
    const [activeId, setActiveId] = useState<string | null>(null);
    const [zMap, setZMap] = useState<Record<string, number>>({});
    const isMobile = useIsMobile();
    const [pos, setPos] = useState<Record<string, { x: number; y: number }>>({});
    const mx = useMotionValue(0);
    const my = useMotionValue(0);

    // пружинка (чтоб плавно)
    const sx = useSpring(mx, { stiffness: 900, damping: 40 });
    const sy = useSpring(my, { stiffness: 900, damping: 40 });

    useEffect(() => {
        if (!heroRef.current || isMobile) return;

        const observer = new IntersectionObserver(
            ([entry]) => setShowCursor(entry.isIntersecting),
            { threshold: 0.6 }
        );

        observer.observe(heroRef.current);
        return () => observer.disconnect();
    }, [isMobile]);



    const spotlightBg = useMotionTemplate`
  radial-gradient(
    420px circle at ${sx}px ${sy}px,
    rgba(255,255,255,0.18),
    transparent 60%
  )
`;


    // Задаем начальные стикеры. ЗАМЕНИ src на свои ассеты.
    const stickers: Sticker[] = useMemo(() => {
        if (isMobile) {
            // 📱 MOBILE — упрощённо и компактно
            return [
                {
                    id: "mafia",
                    src: "/stickers/mafia.png",
                    alt: "Mafia Yernar",
                    w: 220,
                    h: 180,
                    x: 20,
                    y: 530,
                    rotate: 2,
                },
                {
                    id: "ynr",
                    src: "/stickers/ynr.png",
                    alt: "Yernar",
                    w: 200,
                    h: 200,
                    x: 200,
                    y: 30,
                    rotate: 6,
                },
                {
                    id: "mona",
                    src: "/stickers/mona.png",
                    alt: "Mona",
                    w: 200,
                    h: 250,
                    x: 230,
                    y: 480,
                    rotate: 6,
                },

                {
                    id: "plant",
                    src: "/stickers/plant.png",
                    alt: "Plant",
                    w: 180,
                    h: 200,
                    x: 30,
                    y: 40,
                    rotate: -3,
                },
            ];
        }

        // 🖥 DESKTOP — ТВОЙ ВАРИАНТ
        return [
            {
                id: "mafia",
                src: "/stickers/mafia.png",
                alt: "Mafia Yernar",
                w: 330,
                h: 220,
                x: 350,
                y: 50,
                rotate: 2,
            },
            {
                id: "ball",
                src: "/stickers/ball.png",
                alt: "Ball",
                w: 220,
                h: 150,
                x: 900,
                y: 100,
                rotate: -6,
            },
            {
                id: "ynr",
                src: "/stickers/ynr.png",
                alt: "Yernar",
                w: 460,
                h: 350,
                x: 930,
                y: 200,
                rotate: 7,
            },
            {
                id: "mona",
                src: "/stickers/mona.png",
                alt: "Mona",
                w: 280,
                h: 400,
                x: 100,
                y: 120,
                rotate: 4,
            },
            {
                id: "beer",
                src: "/stickers/beer.png",
                alt: "Beer",
                w: 210,
                h: 300,
                x: 1000,
                y: 600,
                rotate: 3,
            },
            {
                id: "rose",
                src: "/stickers/rose.png",
                alt: "Rose",
                w: 250,
                h: 220,
                x: 860,
                y: 400,
                rotate: 3,
            },
            {
                id: "plant",
                src: "/stickers/plant.png",
                alt: "Plant",
                w: 410,
                h: 370,
                x: 150,
                y: 450,
                rotate: 3,
            },
        ];
    }, [isMobile]);

    useEffect(() => {
        setPos(Object.fromEntries(stickers.map(s => [s.id, { x: s.x, y: s.y }])));
    }, [stickers]);


    const bringToFront = (id: string) => {
        setActiveId(id);
        setZMap((prev) => {
            const currentMax = Math.max(0, ...Object.values(prev));
            return { ...prev, [id]: currentMax + 1 };
        });
    };


    return (
        <section
            ref={heroRef}
            className={`relative h-[100svh] w-full overflow-hidden bg-black text-white ${!isMobile ? "cursor-none" : ""
                }`}
            onMouseMove={(e) => {
                if (isMobile) return;
                mx.set(e.clientX);
                my.set(e.clientY);
            }}
        >
            {/* bounds для drag constraints */}
            <div ref={boundsRef} className="absolute inset-0" />

            {/* grid + side gradients (stable) */}
            {/* grid background */}
            <div className="pointer-events-none absolute inset-0 z-0">
                {!isMobile && (
                    <>
                        {/* DESKTOP GRID */}
                        <div
                            className="absolute inset-0 opacity-35"
                            style={{
                                backgroundImage:
                                    "linear-gradient(to right, rgba(255,255,255,0.32) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)",
                                backgroundSize: "60px 60px",
                                backgroundPosition: "center",
                            }}
                        />

                        {/* SIDE FADES */}
                        <div className="absolute inset-y-0 left-0 w-[18%] bg-gradient-to-r from-black/70 to-transparent" />
                        <div className="absolute inset-y-0 right-0 w-[18%] bg-gradient-to-l from-black/70 to-transparent" />
                    </>
                )}

                {isMobile && (
                    <>
                        {/* MOBILE GRID (ярче) */}
                        <div
                            className="absolute inset-0 opacity-45"
                            style={{
                                backgroundImage:
                                    "linear-gradient(to right, rgba(255,255,255,0.38) 1.2px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.28) 1px, transparent 1px)",
                                backgroundSize: "44px 44px",
                                backgroundPosition: "center",
                            }}
                        />

                        {/* TOP + BOTTOM FADE (вместо боков) */}
                        <div className="absolute inset-x-0 top-0 h-[22%] bg-gradient-to-b from-black/65 to-transparent" />
                        <div className="absolute inset-x-0 bottom-0 h-[22%] bg-gradient-to-t from-black/65 to-transparent" />
                    </>
                )}

                {/* Spotlight follows cursor (desktop only) */}
                {!isMobile && (
                    <motion.div
                        className="absolute inset-0"
                        style={{ background: spotlightBg }}
                    />
                )}
            </div>





            {/* Center stack */}
            <div className="relative z-10 mx-auto flex h-full max-w-[1200px] items-center justify-center px-6">
                <CardStack />
            </div>

            {/* Stickers */}
            <div className="absolute inset-0 z-20 pointer-events-none">                {stickers.map((s) => (
                <StickerItem


                    key={s.id}
                    sticker={s}
                    boundsRef={boundsRef}
                    pos={pos[s.id]}
                    setPos={setPos}
                    onFocus={() => bringToFront(s.id)}
                    zIndex={(zMap[s.id] ?? 1) + (activeId === s.id ? 999 : 0)}
                />
            ))}
            </div>

            {/* soft vignette edges */}
            {/* Custom cursor (desktop only) */}
            {!isMobile && showCursor && (
                <motion.div
                    className="pointer-events-none fixed left-0 top-0 z-[999] h-3 w-3 rounded-full bg-white"

                    style={{
                        x: sx,
                        y: sy,
                        translateX: "-50%",
                        translateY: "-50%",
                    }}
                />
            )}
        </section>
    );
}

/** Один draggable-стикер */
function StickerItem({

    sticker,
    boundsRef,
    onFocus,
    zIndex,
    pos,
    setPos,
}: {
    sticker: Sticker;
    boundsRef: React.RefObject<HTMLDivElement>;
    onFocus: () => void;
    zIndex: number;
    pos?: { x: number; y: number };
    setPos: React.Dispatch<
        React.SetStateAction<Record<string, { x: number; y: number }>>
    >;
}) {
    const x = useMotionValue(pos?.x ?? sticker.x);
    const y = useMotionValue(pos?.y ?? sticker.y);

    useEffect(() => {
        if (!pos) return;
        x.set(pos.x);
        y.set(pos.y);
    }, [pos?.x, pos?.y]);

    return (
        <motion.div
            layout={false}
            className="absolute left-0 top-0 select-none will-change-transform pointer-events-auto"
            style={{
                x,
                y,
                width: sticker.w,
                height: sticker.h,
                zIndex,
                rotate: sticker.rotate,
                touchAction: "none"
            }}
            whileHover={{
                scale: 1.04,
                rotate: sticker.rotate + 1.2,
            }}
            whileTap={{
                scale: 0.98,
            }}
            transition={{
                type: "spring",
                stiffness: 260,
                damping: 18,
            }}
            drag

            dragElastic={0.08}
            dragMomentum={false}
            onDragEnd={() => {
                const padding = 20;

                const maxX = window.innerWidth - sticker.w - padding;
                const maxY = window.innerHeight - sticker.h - padding;

                const nextX = Math.min(
                    Math.max(x.get(), padding),
                    maxX
                );

                const nextY = Math.min(
                    Math.max(y.get(), padding),
                    maxY
                );

                x.set(nextX);
                y.set(nextY);

                setPos((prev) => ({
                    ...prev,
                    [sticker.id]: {
                        x: nextX,
                        y: nextY,
                    },
                }));
            }}

            onPointerDown={onFocus}
            onTapStart={onFocus}
            whileDrag={{ scale: 1.06 }}

        >

            <img
                src={sticker.src}
                alt={sticker.alt}
                draggable={false}
                className="h-full w-full object-contain"
            />
        </motion.div>
    );
}



/** Центральный стек карточек */
function CardStack() {
    return (
        <div className="relative w-full max-w-[720px]">
            {/* слои "стека" */}


            {/* верхняя активная карточка */}
            <motion.div
                className="relative mx-auto w-full max-w-[600px]
        rounded-[28px] border-2 border-white bg-black/85
        shadow-[0_30px_90px_rgba(0,0,0,0.7)] backdrop-blur"
                initial={{ y: 28, opacity: 0, scale: 0.97 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 140, damping: 18 }}
            >


                {/* content */}
                <div className="px-8 pt-8">
                    <motion.h1
                        className="max-w-[520px] text-[32px] font-medium leading-tight tracking-[-0.02em]"
                        initial={{ y: -24, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                    >
                        Hey, I'm Yernar.
                    </motion.h1>

                    <motion.p
                        className="mt-3 max-w-[460px] text-[15px] leading-relaxed text-white/65"
                        initial={{ y: -12, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ duration: 0.45, ease: "easeOut", delay: 0.12 }}
                    >
                        I’m a Product Designer building interfaces that solve real problems for users and businesses.
                        I work at the intersection of UX, analytics, and product thinking — from research to launch and beyond.
                    </motion.p>

                    <motion.div
                        className="my-8"
                        initial={{ y: -12, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ duration: 0.45, ease: "easeOut", delay: 0.2 }}
                    >
                        <motion.button
                            className="group inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-black"
                            whileHover={{
                                y: -2,
                                scale: 1.03,
                                boxShadow: "0 14px 26px rgba(255,255,255,0.12), 0 18px 34px rgba(0,0,0,0.55)",
                            }}
                            whileTap={{ y: 0, scale: 0.98 }}
                            transition={{ type: "spring", stiffness: 380, damping: 22 }}
                        >
                            Contact me
                            <motion.span
                                className="inline-block"
                                whileHover={{ x: 3 }}
                                transition={{ type: "spring", stiffness: 500, damping: 26 }}
                            >
                                ↗
                            </motion.span>
                        </motion.button>

                    </motion.div>
                </div>
            </motion.div>
        </div>
    );
}