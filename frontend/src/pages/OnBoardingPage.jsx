import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { ArrowRightIcon, LoaderIcon, MapPinIcon, ShuffleIcon, UserIcon } from "lucide-react";
import useAuthUser from "../hooks/useAuthUser";
import useLogout from "../hooks/useLogout";
import { completeOnboarding } from "../lib/api";
import { LANGUAGES } from "../constants";
import { cacheAvatarSrc, createAvatarDataUri, getAvatarSrc } from "../lib/avatar";
import Logo from "../components/ui/Logo";
import LanguageChip from "../components/ui/LanguageChip";
import { Field } from "../components/ui/Field";
import { fadeUp, stagger } from "../lib/motion";

const LanguageSelect = ({ name, value, onChange, placeholder, a11y }) => (
  <select {...a11y} name={name} value={value} onChange={onChange} className="select select-bordered w-full font-normal">
    <option value="">{placeholder}</option>
    {LANGUAGES.map((lang) => (
      <option key={`${name}-${lang}`} value={lang.toLowerCase()}>
        {lang}
      </option>
    ))}
  </select>
);

const OnBoardingPage = () => {
  const { authUser } = useAuthUser();
  const queryClient = useQueryClient();
  const { logout } = useLogout();

  const [formState, setFormState] = useState({
    fullName: authUser?.fullName || "",
    bio: authUser?.bio || "",
    nativeLanguage: authUser?.nativeLanguage || "",
    learningLanguage: authUser?.learningLanguage || "",
    location: authUser?.location || "",
    profilePic: getAvatarSrc(authUser),
  });

  const { mutate: onboardingMutation, isPending } = useMutation({
    mutationFn: completeOnboarding,
    onSuccess: () => {
      toast.success("Profile onboarded successfully");
      queryClient.invalidateQueries({ queryKey: ["authUser"] });
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Something went wrong. Please try again.");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onboardingMutation(formState);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormState({
      ...formState,
      [name]: value,
    });
  };

  const handleRandomAvatar = () => {
    const seed = Math.random().toString(36).slice(2, 10);
    const randomAvatar = createAvatarDataUri(seed, formState.fullName || authUser?.fullName || "User");
    cacheAvatarSrc(authUser, randomAvatar);
    setFormState({ ...formState, profilePic: randomAvatar });
    toast.success("Random profile picture generated!");
  };

  const completed = ["fullName", "bio", "nativeLanguage", "learningLanguage", "location"].filter((k) =>
    String(formState[k] || "").trim()
  ).length;
  const progress = Math.round((completed / 5) * 100);

  return (
    <div className="relative min-h-dvh overflow-hidden bg-base-100">
      <div className="bg-grid mask-fade-b pointer-events-none absolute inset-x-0 top-0 h-[420px] opacity-60" aria-hidden="true" />
      <div className="glow-primary pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[720px] -translate-x-1/2" aria-hidden="true" />

      <header className="relative flex h-16 items-center justify-between px-5 sm:px-8">
        <Logo />
        <button type="button" onClick={logout} className="text-sm text-muted transition-colors hover:text-base-content">
          Sign out
        </button>
      </header>

      <motion.main
        variants={stagger(0.07)}
        initial="hidden"
        animate="show"
        className="relative mx-auto w-full max-w-5xl px-5 pb-16 pt-6 sm:px-8 sm:pt-10"
      >
        <motion.div variants={fadeUp} className="max-w-xl">
          <p className="eyebrow mb-2">Almost there</p>
          <h1 className="text-[28px] font-semibold leading-9 tracking-[-0.035em] sm:text-[34px] sm:leading-10">
            Set up your profile
          </h1>
          <p className="mt-2 text-[15px] text-muted">
            Tell us what you speak and what you're learning, and we'll match you with the right partners.
          </p>
        </motion.div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-10">
          {/* Live preview */}
          <motion.aside variants={fadeUp} className="lg:sticky lg:top-8 lg:self-start">
            <div className="surface-raised overflow-hidden">
              <div className="relative h-20 bg-gradient-to-br from-primary/25 via-secondary/15 to-transparent">
                <div className="bg-grid absolute inset-0 opacity-50" aria-hidden="true" />
              </div>
              <div className="-mt-10 px-5 pb-5">
                <div className="relative inline-block">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.img
                      key={formState.profilePic}
                      src={formState.profilePic}
                      alt="Profile preview"
                      initial={{ opacity: 0, scale: 0.85, rotate: -8 }}
                      animate={{ opacity: 1, scale: 1, rotate: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ type: "spring", stiffness: 300, damping: 22 }}
                      className="size-20 rounded-full object-cover ring-4 ring-base-200"
                    />
                  </AnimatePresence>
                </div>
                <p className="mt-3 truncate text-base font-semibold tracking-tight">
                  {formState.fullName || <span className="text-subtle">Your name</span>}
                </p>
                <p className="flex items-center gap-1 truncate text-xs text-subtle">
                  <MapPinIcon className="size-3" />
                  {formState.location || "Location"}
                </p>
                <p className={`mt-3 line-clamp-3 text-sm ${formState.bio ? "text-muted" : "italic text-subtle"}`}>
                  {formState.bio || "A short bio helps partners get to know you."}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {formState.nativeLanguage ? (
                    <LanguageChip language={formState.nativeLanguage} variant="native" />
                  ) : (
                    <span className="chip border-dashed text-subtle">Native language</span>
                  )}
                  {formState.learningLanguage ? (
                    <LanguageChip language={formState.learningLanguage} variant="learning" />
                  ) : (
                    <span className="chip border-dashed text-subtle">Learning</span>
                  )}
                </div>

                <button type="button" onClick={handleRandomAvatar} className="btn btn-quiet btn-sm mt-5 w-full">
                  <ShuffleIcon className="size-4" strokeWidth={1.75} />
                  Generate random avatar
                </button>
              </div>
            </div>

            <div className="mt-4 px-1">
              <div className="flex items-center justify-between text-xs text-subtle">
                <span>Profile completeness</span>
                <span className="font-mono tabular-nums">{progress}%</span>
              </div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-base-content/10">
                <motion.div
                  className="h-full rounded-full bg-primary"
                  initial={false}
                  animate={{ width: `${progress}%` }}
                  transition={{ type: "spring", stiffness: 200, damping: 30 }}
                />
              </div>
            </div>
          </motion.aside>

          {/* Form */}
          <motion.form variants={fadeUp} onSubmit={handleSubmit} className="surface p-5 sm:p-8">
            <fieldset className="space-y-5">
              <legend className="text-[15px] font-semibold tracking-tight">About you</legend>

              <Field label="Full name" icon={UserIcon}>
                {(a11y) => (
                  <input
                    {...a11y}
                    type="text"
                    name="fullName"
                    autoComplete="name"
                    value={formState.fullName}
                    onChange={handleChange}
                    className="input input-bordered w-full pl-10"
                    placeholder="Your full name"
                  />
                )}
              </Field>

              <Field label="Bio" hint="What do you enjoy talking about? What are your goals?">
                {(a11y) => (
                  <textarea
                    {...a11y}
                    name="bio"
                    value={formState.bio}
                    onChange={handleChange}
                    className="textarea textarea-bordered min-h-24 w-full leading-6"
                    placeholder="I love cooking, indie films, and want to be conversational before my trip to…"
                  />
                )}
              </Field>
            </fieldset>

            <div className="divider-x my-8" />

            <fieldset className="space-y-5">
              <legend className="text-[15px] font-semibold tracking-tight">Languages</legend>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field label="Native language">
                  {(a11y) => (
                    <LanguageSelect
                      a11y={a11y}
                      name="nativeLanguage"
                      value={formState.nativeLanguage}
                      onChange={handleChange}
                      placeholder="Select native language"
                    />
                  )}
                </Field>
                <Field label="Learning">
                  {(a11y) => (
                    <LanguageSelect
                      a11y={a11y}
                      name="learningLanguage"
                      value={formState.learningLanguage}
                      onChange={handleChange}
                      placeholder="Select language to learn"
                    />
                  )}
                </Field>
              </div>

              <Field label="Location" icon={MapPinIcon}>
                {(a11y) => (
                  <input
                    {...a11y}
                    type="text"
                    name="location"
                    autoComplete="address-level2"
                    value={formState.location}
                    onChange={handleChange}
                    className="input input-bordered w-full pl-10"
                    placeholder="City, Country"
                  />
                )}
              </Field>
            </fieldset>

            <div className="mt-8 flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-center text-xs text-subtle sm:text-left">Takes less than a minute.</p>
              <button className="btn btn-primary btn-lg group" disabled={isPending} type="submit">
                {isPending ? (
                  <>
                    <LoaderIcon className="size-4 animate-spin" />
                    Saving profile…
                  </>
                ) : (
                  <>
                    Complete onboarding
                    <ArrowRightIcon className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </>
                )}
              </button>
            </div>
          </motion.form>
        </div>
      </motion.main>
    </div>
  );
};

export default OnBoardingPage;
