import { useEffect, useState } from "react";
import { Link } from "react-router";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRightIcon,
  ArrowRightLeftIcon,
  BellIcon,
  CheckIcon,
  MessageCircleIcon,
  MicIcon,
  UserPlusIcon,
  VideoIcon,
} from "lucide-react";
import Logo from "../components/ui/Logo";
import ThemeSelector from "../components/ThemeSelector";
import LanguageFlag from "../components/LanguageFlag";
import ConversationShowcase from "../components/marketing/ConversationShowcase";
import { LANGUAGES } from "../constants";
import { createAvatarDataUri } from "../lib/avatar";
import { EASE_OUT, fadeUp, stagger } from "../lib/motion";

/* ---------------------------------------------------------------- */

const Reveal = ({ children, className = "", delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-80px" }}
    transition={{ duration: 0.7, ease: EASE_OUT, delay }}
    className={className}
  >
    {children}
  </motion.div>
);

const SectionIntro = ({ eyebrow, title, description }) => (
  <Reveal className="mx-auto max-w-2xl text-center">
    <p className="eyebrow mb-3">{eyebrow}</p>
    <h2 className="text-balance text-3xl font-semibold tracking-[-0.035em] sm:text-[40px] sm:leading-[1.1]">{title}</h2>
    {description && <p className="mx-auto mt-4 max-w-xl text-pretty text-[15px] text-muted sm:text-base">{description}</p>}
  </Reveal>
);

/* ------------------------------ Nav ------------------------------ */

const LandingNav = () => {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300 ${
        scrolled ? "border-b hairline bg-base-100/75 backdrop-blur-xl" : "border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5 sm:px-8">
        <Logo />
        <nav aria-label="Sections" className="hidden items-center gap-1 md:flex">
          {[
            ["Features", "#features"],
            ["How it works", "#how"],
            ["Languages", "#languages"],
          ].map(([label, href]) => (
            <a
              key={href}
              href={href}
              className="rounded-md px-3 py-1.5 text-sm text-muted transition-colors hover:text-base-content"
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <ThemeSelector />
          <Link to="/login" className="btn btn-ghost btn-sm hidden sm:inline-flex">
            Sign in
          </Link>
          <Link to="/signup" className="btn btn-primary btn-sm">
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
};

/* ------------------------------ Hero ----------------------------- */

const Hero = () => (
  <section className="relative overflow-hidden pt-28 sm:pt-36">
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <div className="bg-grid absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]" />
      <div className="glow-primary absolute -top-48 left-1/2 h-[560px] w-[1000px] -translate-x-1/2" />
    </div>

    <div className="relative mx-auto grid max-w-6xl items-center gap-16 px-5 pb-20 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:pb-28">
      <motion.div variants={stagger(0.08, 0.05)} initial="hidden" animate="show">
        <motion.div variants={fadeUp}>
          <Link
            to="/signup"
            className="group inline-flex items-center gap-2 rounded-full border hairline bg-base-200/60 py-1 pl-1 pr-3 text-xs text-muted backdrop-blur transition-colors hover:border-base-content/20 hover:text-base-content"
          >
            <span className="rounded-full bg-primary/15 px-2 py-0.5 font-medium text-primary">New</span>
            HD video calls, built right in
            <ArrowRightIcon className="size-3 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </motion.div>

        <motion.h1
          variants={fadeUp}
          className="mt-6 text-balance text-[44px] font-semibold leading-[1.02] tracking-tightest sm:text-6xl lg:text-[68px]"
        >
          <span className="text-gradient">Learn a language</span>
          <br />
          <span className="font-display text-[1.08em] font-normal italic tracking-[-0.02em] text-primary">face to face.</span>
        </motion.h1>

        <motion.p variants={fadeUp} className="mt-6 max-w-lg text-pretty text-base leading-7 text-muted sm:text-lg sm:leading-8">
          Connectly pairs you with native speakers who want to learn your language. Chat in real time, hop on a video
          call, and grow fluent together.
        </motion.p>

        <motion.div variants={fadeUp} className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Link to="/signup" className="btn btn-primary btn-lg group">
            Start practising free
            <ArrowRightIcon className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
          <Link to="/login" className="btn btn-quiet btn-lg">
            I have an account
          </Link>
        </motion.div>

        <motion.ul variants={fadeUp} className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-subtle">
          {["Free to join", `${LANGUAGES.length} languages`, "No downloads"].map((t) => (
            <li key={t} className="flex items-center gap-1.5">
              <CheckIcon className="size-3.5 text-primary" strokeWidth={2.5} />
              {t}
            </li>
          ))}
        </motion.ul>
      </motion.div>

      <div className="relative mx-auto w-full max-w-md lg:max-w-none">
        <ConversationShowcase />
      </div>
    </div>
  </section>
);

/* ---------------------------- Languages -------------------------- */

const LanguageMarquee = () => {
  const reduce = useReducedMotion();
  const items = [...LANGUAGES, ...LANGUAGES];
  return (
    <section id="languages" className="scroll-mt-20 border-y hairline bg-base-200/40 py-10" aria-label="Supported languages">
      <p className="eyebrow mb-6 text-center">Practise any of {LANGUAGES.length} languages</p>
      <div className="mask-fade-x overflow-hidden">
        <ul className={`flex w-max gap-3 ${reduce ? "flex-wrap justify-center px-5" : "animate-marquee hover:[animation-play-state:paused]"}`}>
          {(reduce ? LANGUAGES : items).map((lang, i) => (
            <li
              key={`${lang}-${i}`}
              aria-hidden={i >= LANGUAGES.length ? "true" : undefined}
              className="flex items-center gap-2 rounded-full border hairline bg-base-100 px-4 py-2 text-sm font-medium text-base-content/80"
            >
              <LanguageFlag language={lang} />
              {lang}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

/* ----------------------------- Features -------------------------- */

const avatarA = createAvatarDataUri("feat-a", "Mei Lin");
const avatarB = createAvatarDataUri("feat-b", "Jonas Weber");
const avatarC = createAvatarDataUri("feat-c", "Amara Diallo");

const FeatureCard = ({ icon: Icon, title, description, children, className = "", delay = 0 }) => (
  <Reveal delay={delay} className={className}>
    <div className="group surface relative flex h-full flex-col overflow-hidden p-6 transition-colors duration-300 hover:border-base-content/15 sm:p-7">
      <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" aria-hidden="true">
        <div className="glow-primary absolute -right-24 -top-24 size-72" />
      </div>
      <div className="relative grid size-10 place-items-center rounded-xl border hairline bg-base-100">
        <Icon className="size-[18px] text-primary" strokeWidth={1.75} />
      </div>
      <h3 className="relative mt-5 text-lg font-semibold tracking-tight">{title}</h3>
      <p className="relative mt-1.5 max-w-sm text-sm leading-6 text-muted">{description}</p>
      {children && <div className="relative mt-6 flex flex-1 flex-col justify-end">{children}</div>}
    </div>
  </Reveal>
);

const Features = () => (
  <section id="features" className="scroll-mt-20 py-24 sm:py-32">
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      <SectionIntro
        eyebrow="Features"
        title="Everything you need to actually speak"
        description="No flashcards, no streak anxiety. Just real people, real conversations, and the tools to keep them going."
      />

      <div className="mt-16 grid gap-4 md:grid-cols-6">
        <FeatureCard
          className="md:col-span-4"
          icon={ArrowRightLeftIcon}
          title="Matched by language exchange"
          description="We suggest partners whose native language is the one you're learning, and who want to learn yours."
        >
          <div className="flex flex-col gap-2.5 sm:flex-row">
            {[
              { img: avatarA, name: "Mei Lin", speaks: "mandarin", learns: "english", match: true },
              { img: avatarB, name: "Jonas Weber", speaks: "german", learns: "spanish" },
            ].map((p) => (
              <div key={p.name} className="flex flex-1 items-center gap-3 rounded-xl border hairline bg-base-100 p-3">
                <img src={p.img} alt="" className="size-9 rounded-full" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{p.name}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-subtle">
                    <LanguageFlag language={p.speaks} />
                    <ArrowRightIcon className="size-3" />
                    <LanguageFlag language={p.learns} />
                  </p>
                </div>
                {p.match && (
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-primary">
                    Match
                  </span>
                )}
              </div>
            ))}
          </div>
        </FeatureCard>

        <FeatureCard
          className="md:col-span-2"
          delay={0.08}
          icon={VideoIcon}
          title="HD video calls"
          description="Go from text to face-to-face in one click, right in your browser."
        >
          <div className="relative grid aspect-[16/10] place-items-center overflow-hidden rounded-xl border hairline bg-neutral">
            <img src={avatarC} alt="" className="size-14 rounded-full ring-4 ring-white/10" />
            <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1.5">
              {[MicIcon, VideoIcon].map((I, i) => (
                <span key={i} className="grid size-7 place-items-center rounded-full bg-white/10 text-white/80">
                  <I className="size-3.5" />
                </span>
              ))}
              <span className="grid size-7 place-items-center rounded-full bg-error text-white">
                <VideoIcon className="size-3.5" />
              </span>
            </div>
          </div>
        </FeatureCard>

        <FeatureCard
          className="md:col-span-2"
          delay={0.04}
          icon={MessageCircleIcon}
          title="Real-time chat"
          description="Fast, reliable messaging with threads, reactions and attachments."
        >
          <div className="space-y-2">
            <div className="w-fit max-w-[85%] rounded-2xl rounded-bl-md bg-base-300 px-3 py-1.5 text-xs">Bonjour ! Ça va ?</div>
            <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-primary px-3 py-1.5 text-xs text-primary-content">
              Très bien, merci 😊
            </div>
          </div>
        </FeatureCard>

        <FeatureCard
          className="md:col-span-2"
          delay={0.08}
          icon={UserPlusIcon}
          title="Your own network"
          description="Send requests, accept the ones you like, and build a circle of partners."
        >
          <div className="flex items-center justify-between rounded-xl border hairline bg-base-100 p-3">
            <div className="flex -space-x-2">
              {[avatarA, avatarB, avatarC].map((src, i) => (
                <img key={i} src={src} alt="" className="size-8 rounded-full ring-2 ring-base-100" />
              ))}
            </div>
            <span className="rounded-md bg-primary px-2.5 py-1 text-xs font-medium text-primary-content">Accept</span>
          </div>
        </FeatureCard>

        <FeatureCard
          className="md:col-span-2"
          delay={0.12}
          icon={BellIcon}
          title="Never miss a partner"
          description="Notifications for new requests and new connections, all in one inbox."
        >
          <div className="flex items-center gap-3 rounded-xl border hairline bg-base-100 p-3">
            <img src={avatarB} alt="" className="size-8 rounded-full" />
            <p className="text-xs text-muted">
              <span className="font-medium text-base-content">Jonas</span> accepted your request
            </p>
          </div>
        </FeatureCard>
      </div>
    </div>
  </section>
);

/* --------------------------- How it works ------------------------ */

const STEPS = [
  { title: "Create your profile", body: "Tell us your native language, the one you're learning, and a little about yourself." },
  { title: "Find your match", body: "Browse learners picked for your exchange and send a friend request in one tap." },
  { title: "Start talking", body: "Chat, share a video call link, and practise together as often as you like." },
];

const HowItWorks = () => (
  <section id="how" className="scroll-mt-20 border-t hairline bg-base-200/30 py-24 sm:py-32">
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      <SectionIntro eyebrow="How it works" title="From sign up to first conversation in minutes" />
      <ol className="relative mt-16 grid gap-4 md:grid-cols-3">
        {STEPS.map((step, i) => (
          <motion.li
            key={step.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, ease: EASE_OUT, delay: i * 0.08 }}
            className="surface h-full p-6 sm:p-7"
          >
            <span className="font-mono text-xs text-primary">0{i + 1}</span>
            <h3 className="mt-4 text-lg font-semibold tracking-tight">{step.title}</h3>
            <p className="mt-1.5 text-sm leading-6 text-muted">{step.body}</p>
          </motion.li>
        ))}
      </ol>
    </div>
  </section>
);

/* ------------------------------ CTA ------------------------------ */

const FinalCTA = () => (
  <section className="py-24 sm:py-32">
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl border hairline bg-base-200 px-6 py-16 text-center sm:px-16 sm:py-20">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="bg-grid absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
            <div className="glow-primary absolute -bottom-40 left-1/2 h-[400px] w-[800px] -translate-x-1/2" />
          </div>
          <div className="relative">
            <h2 className="mx-auto max-w-2xl text-balance text-3xl font-semibold tracking-[-0.035em] sm:text-5xl sm:leading-[1.05]">
              Your next conversation is <span className="font-display font-normal italic text-primary">waiting.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-md text-[15px] text-muted sm:text-base">
              Join free and meet a partner who speaks the language you're learning.
            </p>
            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <Link to="/signup" className="btn btn-primary btn-lg group">
                Create your free account
                <ArrowRightIcon className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </div>
  </section>
);

const Footer = () => (
  <footer className="border-t hairline">
    <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 sm:flex-row sm:px-8">
      <Logo />
      <nav aria-label="Footer" className="flex gap-6 text-sm text-muted">
        <a href="#features" className="hover:text-base-content">Features</a>
        <a href="#how" className="hover:text-base-content">How it works</a>
        <Link to="/login" className="hover:text-base-content">Sign in</Link>
      </nav>
      <p className="text-xs text-subtle">© {new Date().getFullYear()} Connectly</p>
    </div>
  </footer>
);

const LandingPage = () => (
  <div className="min-h-dvh overflow-x-clip bg-base-100">
    <LandingNav />
    <main>
      <Hero />
      <LanguageMarquee />
      <Features />
      <HowItWorks />
      <FinalCTA />
    </main>
    <Footer />
  </div>
);

export default LandingPage;
