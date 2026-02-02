"use client";

import { useRef, useState, useEffect } from "react";
import { motion, useScroll, useTransform, useMotionTemplate } from "framer-motion";


type Project = {
    title: string;
    tag: string;
    year: string;
    href?: string;
};

const projects: Project[] = [
    {
        title: "IBFL 2.0",
        tag: "Banking • Web",
        year: "2025",
        href: "/work/ibfl",
    },
    {
        title: "VSPS Controls",
        tag: "Payments • Mobile",
        year: "2026",
        href: "/work/vsps",
    },
    {
        title: "Design System",
        tag: "System • Figma",
        year: "2025",
        href: "/work/design-system",
    },
    {
        title: "Analytics UX",
        tag: "Product • Data",
        year: "2025",
        href: "/work/analytics",
    },
];

export function ProjectsSection() {
    useEffect(() => {
        return () => {
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
        };
    }, []);

    const [headline, setHeadline] = useState("Projects");

    const rafRef = useRef<number | null>(null);

    const matrixTo = (text: string) => {
        runMatrixScramble({
            from: headline,
            to: text,
            set: setHeadline,
            duration: 520, // можно 350-800
            fps: 30,
            rafRef,
        });
    };

    const MATRIX_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

    function runMatrixScramble(params: {
        from: string;
        to: string;
        set: (v: string) => void;
        duration?: number;
        fps?: number;
        rafRef: React.MutableRefObject<number | null>;
    }) {
        const { from, to, set, duration = 520, fps = 30, rafRef } = params;

        if (rafRef.current) cancelAnimationFrame(rafRef.current);

        const start = performance.now();
        const maxLen = Math.max(from.length, to.length);
        const frameInterval = 1000 / fps;
        let last = 0;

        const tick = (now: number) => {
            rafRef.current = requestAnimationFrame(tick);

            // ограничим частоту, чтобы не жрало CPU
            if (now - last < frameInterval) return;
            last = now;

            const t = Math.min((now - start) / duration, 1);
            const revealCount = Math.floor(t * maxLen);

            let out = "";
            for (let i = 0; i < maxLen; i++) {
                const targetChar = to[i] ?? "";
                const fromChar = from[i] ?? "";

                if (i < revealCount) {
                    out += targetChar;
                } else {
                    // пробелы не шумим
                    if (targetChar === " ") out += " ";
                    else if (fromChar === " ") out += " ";
                    else out += MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)];
                }
            }

            set(out);

            // финал
            if (t >= 1) {
                cancelAnimationFrame(rafRef.current!);
                rafRef.current = null;
                set(to);
            }
        };

        rafRef.current = requestAnimationFrame(tick);
    }

    const sectionRef = useRef<HTMLElement | null>(null);
    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ["start 95%", "end 10%"],
    });

    const opacity = useTransform(scrollYProgress, [0, 0.35], [0, 1]);
    const y = useTransform(scrollYProgress, [0, 0.35], [24, 0]);
    const blurPx = useTransform(scrollYProgress, [0, 0.35], [14, 0]);
    const filter = useMotionTemplate`blur(${blurPx}px)`;
    const titleY = useTransform(scrollYProgress, [0, 1], [18, -18]);

    return (
        <section
            ref={sectionRef}
            className="relative bg-black text-white overflow-hidden"
        >
            {/* Linear grid background (columns) */}
            <div className="pointer-events-none absolute inset-0 z-0">
                <div
                    className="absolute inset-0 opacity-[0.06]"
                    style={{
                        backgroundImage:
                            "linear-gradient(to right, rgba(255,255,255,0.35) 1px, transparent 1px)",
                        backgroundSize: "120px 100%",
                        backgroundPosition: "center",
                    }}
                />
                <div className="absolute inset-x-0 top-0 h-[30%] bg-gradient-to-b from-black to-transparent" />
                <div className="absolute inset-x-0 bottom-0 h-[35%] bg-gradient-to-t from-black to-transparent" />
            </div>

            <motion.div
                className="relative z-10 mx-auto max-w-[1200px] px-6 py-16 md:py-20 min-h-[100svh] flex flex-col"
                style={{
                    opacity,
                    y,
                    filter,
                }}

            >
                <div>
                    <p className="text-sm tracking-wide text-white/55">Selected work</p>
                    <motion.h2
                        style={{ y: titleY }}
                        className="
    mt-6
    font-medium tracking-[-0.035em]
    text-[14vw] leading-[0.95]
    md:text-[11vw]
    lg:text-[9vw]
    xl:text-[6vw]
    select-none
    whitespace-nowrap
  "
                    >
                        <span className="inline-block tabular-nums">{headline}</span>
                    </motion.h2>

                </div>

                <div className="mt-28 md:mt-40 lg:mt-48 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {projects.map((p) => (
                        <ProjectCard
                            key={p.title}
                            p={p}
                            onHover={() => matrixTo(p.title)}
                            onLeave={() => matrixTo("Projects")}
                        />
                    ))}
                </div>
            </motion.div>
        </section>
    );
}


function ProjectCard({
    p,
    onHover,
    onLeave,
}: {
    p: Project;
    onHover: () => void;
    onLeave: () => void;
}) {
    const CardTag = p.href ? "a" : "div";

    return (
        <CardTag
            {...(p.href ? { href: p.href } : {})}
            onMouseEnter={onHover}
            onMouseLeave={onLeave}
            className={[
                "group block bg-black/80",
                "shadow-[0_30px_90px_rgba(0,0,0,0.75)] backdrop-blur",
                "transition-transform duration-200",
                "hover:-translate-y-1",
            ].join(" ")}
        >
            {/* Медиа-плейсхолдер (можешь заменить на Image позже) */}
            <div className="h-44 border-b border-white/15 bg-white/5" />

            <div className="p-7">
                <div className="flex items-start justify-between gap-6">
                    <div>
                        <p className="text-xs text-white/55">{p.tag}</p>
                        <h3 className="mt-2 text-2xl font-medium tracking-[-0.02em]">
                            {p.title}
                        </h3>
                    </div>
                    <div className="text-sm text-white/55">{p.year}</div>
                </div>




            </div>
        </CardTag>
    );
}
