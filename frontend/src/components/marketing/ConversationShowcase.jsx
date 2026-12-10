import { memo } from "react";
import { motion } from "framer-motion";
import { MicIcon, VideoIcon } from "lucide-react";
import { createAvatarDataUri } from "../../lib/avatar";
import LanguageFlag from "../LanguageFlag";
import { EASE_OUT } from "../../lib/motion";

// Illustrative product preview for marketing surfaces (landing + auth).
const PARTNER = { name: "Lucía Romero", city: "Madrid", avatar: createAvatarDataUri("lucia-showcase", "Lucía Romero") };
const YOU = { avatar: createAvatarDataUri("you-showcase", "Alex Kim") };

const MESSAGES = [
  { from: "partner", text: "¡Hola! ¿Practicamos un poco hoy?", note: "Hi! Shall we practise a bit today?" },
  { from: "you", text: "¡Sí! Can you correct my Spanish as we go?" },
  { from: "partner", text: "Claro. Empieza tú: ¿qué hiciste el fin de semana?", note: "Sure. You start: what did you do at the weekend?" },
  { from: "you", text: "Fui a la playa con mis amigos 🌊" },
];

const bubble = {
  hidden: { opacity: 0, y: 10, scale: 0.98 },
  show: (i) => ({ opacity: 1, y: 0, scale: 1, transition: { delay: 0.5 + i * 0.55, duration: 0.45, ease: EASE_OUT } }),
};

const ConversationShowcase = ({ className = "" }) => (
  <div className={`relative ${className}`}>
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.15 }}
      className="relative overflow-hidden rounded-2xl border hairline bg-base-100/90 shadow-float backdrop-blur"
    >
      {/* header */}
      <div className="flex items-center gap-3 border-b hairline px-4 py-3">
        <span className="relative inline-flex size-9">
          <img src={PARTNER.avatar} alt="" className="size-full rounded-full" />
          <span className="absolute bottom-0 right-0 size-2.5 rounded-full bg-success ring-2 ring-base-100" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-sm font-semibold">
            {PARTNER.name} <LanguageFlag language="spanish" />
          </p>
          <p className="text-xs text-success">Online · {PARTNER.city}</p>
        </div>
        <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-content" aria-hidden="true">
          <VideoIcon className="size-4" strokeWidth={2} />
        </span>
      </div>

      {/* messages */}
      <div className="space-y-3 px-4 py-5" aria-hidden="true">
        {MESSAGES.map((m, i) => {
          const mine = m.from === "you";
          return (
            <motion.div
              key={i}
              custom={i}
              variants={bubble}
              initial="hidden"
              animate="show"
              className={`flex items-end gap-2 ${mine ? "flex-row-reverse" : ""}`}
            >
              <img src={mine ? YOU.avatar : PARTNER.avatar} alt="" className="size-6 shrink-0 rounded-full" />
              <div className={`max-w-[78%] ${mine ? "items-end" : ""} flex flex-col`}>
                <div
                  className={`rounded-2xl px-3.5 py-2 text-[13px] leading-5 ${
                    mine ? "rounded-br-md bg-primary text-primary-content" : "rounded-bl-md bg-base-300 text-base-content"
                  }`}
                >
                  {m.text}
                </div>
                {m.note && <p className="mt-1 px-1 text-[11px] italic text-subtle">{m.note}</p>}
              </div>
            </motion.div>
          );
        })}

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 + MESSAGES.length * 0.55 }}
          className="flex items-center gap-2"
        >
          <img src={PARTNER.avatar} alt="" className="size-6 rounded-full" />
          <div className="flex gap-1 rounded-2xl rounded-bl-md bg-base-300 px-3.5 py-3">
            {[0, 1, 2].map((d) => (
              <motion.span
                key={d}
                className="size-1.5 rounded-full bg-base-content/50"
                animate={{ y: [0, -3, 0], opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 1, repeat: Infinity, delay: d * 0.15, ease: "easeInOut" }}
              />
            ))}
          </div>
        </motion.div>
      </div>

      {/* composer */}
      <div className="flex items-center gap-2 border-t hairline px-4 py-3" aria-hidden="true">
        <div className="flex h-9 flex-1 items-center rounded-lg border hairline bg-base-200 px-3 text-xs text-subtle">
          Escribe un mensaje…
        </div>
        <span className="grid size-9 place-items-center rounded-lg border hairline text-base-content/60">
          <MicIcon className="size-4" strokeWidth={1.75} />
        </span>
      </div>
    </motion.div>

    {/* floating correction card */}
    <motion.div
      initial={{ opacity: 0, x: 16, y: 8 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ delay: 2.9, duration: 0.6, ease: EASE_OUT }}
      className="absolute -bottom-6 -right-3 hidden w-56 rounded-xl border hairline bg-base-200/95 p-3 shadow-lift backdrop-blur sm:block lg:-right-8"
      aria-hidden="true"
    >
      <p className="eyebrow mb-1.5 !text-[10px]">Correction</p>
      <p className="text-xs leading-5 text-muted">
        <span className="text-error/80 line-through">Yo fue</span> <span className="font-medium text-success">Fui</span> a la playa
      </p>
    </motion.div>
  </div>
);

export default memo(ConversationShowcase);
