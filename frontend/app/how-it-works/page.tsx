import type { ReactNode } from "react";
import Link from "next/link";
import { AmbientGlow } from "@/components/AmbientGlow";
import { Card } from "@/components/ui/Card";
import { buttonClasses } from "@/components/ui/Button";
import {
  BoltIcon,
  CheckIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  ServerIcon,
  XIcon,
} from "@/components/icons";

const GITHUB_URL = "https://github.com/ermalkomoni/SnapSendAI";

function SectionKicker({ children }: { children: string }) {
  return (
    <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.15em] text-text-2">
      <span className="h-1.5 w-1.5 rounded-full bg-cyan" />
      {children}
    </span>
  );
}

interface Step {
  number: string;
  title: string;
  description: ReactNode;
  code: ReactNode;
  tone: "violet" | "ember";
}

const STEPS: Step[] = [
  {
    number: "01",
    title: "Your browser generates the key",
    tone: "violet",
    description: (
      <>
        When you create a secret, your browser generates a random 256-bit key and IV using the{" "}
        <span className="font-mono text-text">Web Crypto API</span>. No third-party crypto
        library, no server round-trip, the key is born on your device.
      </>
    ),
    code: (
      <>
        <span className="text-text-2">const</span> key = <span className="text-cyan">await</span>{" "}
        crypto
        <br />
        &nbsp;&nbsp;.subtle.generateKey(
        <br />
        &nbsp;&nbsp;&nbsp;&nbsp;{"{ "}name: <span className="text-green">&apos;AES-GCM&apos;</span>,
        <br />
        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;length: 256 {"}, …)"}
      </>
    ),
  },
  {
    number: "02",
    title: "Encryption happens locally",
    tone: "violet",
    description: (
      <>
        The secret is encrypted in your browser tab with{" "}
        <span className="font-mono text-text">AES-256-GCM</span>. What leaves your device is
        ciphertext, mathematically unreadable without the key that never left.
      </>
    ),
    code: (
      <>
        plaintext
        <br />
        <span className="text-cyan">──encrypt──▶</span> a91f…c04e
        <br />
        <span className="text-text-3">{"// only this is sent"}</span>
      </>
    ),
  },
  {
    number: "03",
    title: "The server stores what it can't read",
    tone: "violet",
    description: (
      <>
        The API drops the ciphertext into Redis with a TTL matching your expiry. There&apos;s no
        relational database, no backup trail, no analytics, an opaque blob with a countdown.
      </>
    ),
    code: (
      <>
        <span className="text-cyan">SET</span> secret:8fJq2xVb
        <br />
        &nbsp;&nbsp;{"{ ciphertext, iv }"}
        <br />
        <span className="text-cyan">EX</span> 3600{" "}
        <span className="text-text-3">{"// self-destructs"}</span>
      </>
    ),
  },
  {
    number: "04",
    title: "The key travels in the URL fragment",
    tone: "violet",
    description: (
      <>
        Your share link carries the key after the <span className="font-mono text-text">#</span>.
        By the URL specification itself, browsers never send fragments to any server, this is a
        hard guarantee of the web platform, not an app-level promise.
      </>
    ),
    code: (
      <>
        /s/8fJq2xVb<span className="font-bold text-cyan">#key=</span>X9dK…
        <br />
        <span className="text-text-3">{"// fragment stays"}</span>
        <br />
        <span className="text-text-3">{"// in the browser"}</span>
      </>
    ),
  },
  {
    number: "05",
    title: "Read once, then it burns",
    tone: "ember",
    description: (
      <>
        The recipient&apos;s browser fetches the ciphertext, decrypts it locally, and displays it.
        A Lua script decrements views and deletes atomically ,  even two simultaneous readers
        can&apos;t get a second copy. TTL cleans up anything never opened.
      </>
    ),
    code: (
      <>
        <span className="text-text-3">-- atomic burn</span>
        <br />
        <span className="text-cyan">if</span> views &lt; 1 <span className="text-cyan">then</span>
        <br />
        &nbsp;&nbsp;redis.DEL(id)
        <br />
        <span className="text-cyan">end</span>
      </>
    ),
  },
];

const SEES_ITEMS = [
  {
    label: "ciphertext",
    description: "an encrypted blob it has no key for",
  },
  {
    label: "iv",
    description: "a public initialization vector, useless without the key",
  },
  {
    label: "expiry & view count",
    description: "housekeeping needed to burn on time",
  },
  {
    label: "a random id",
    description: "the lookup handle in your link's path",
  },
];

const NEVER_ITEMS = [
  {
    label: "your plaintext",
    description: "it's encrypted before any request is made",
  },
  {
    label: "the encryption key",
    description: "it exists only in the URL fragment",
  },
  {
    label: "who you are",
    description: "no accounts, no history, no audit trail",
  },
  {
    label: "anything after it burns",
    description: "deletion is atomic and final",
  },
];

const FEATURES = [
  {
    kicker: "Encryption",
    title: "Web Crypto API",
    description:
      "Native browser crypto ,  AES-256-GCM with authenticated encryption. No third-party crypto libraries to audit or trust.",
    icon: <LockIcon />,
  },
  {
    kicker: "Storage",
    title: "Redis, and nothing else",
    description:
      "Native TTL handles expiry with no cron jobs. A Lua script makes burn-on-read atomic under concurrent reads.",
    icon: <ServerIcon />,
  },
  {
    kicker: "Backend",
    title: ".NET Web API",
    description:
      "A deliberately simple N-tier API: three endpoints, per-IP rate limiting, and zero logging of anything secret-adjacent.",
    icon: <BoltIcon />,
  },
];

const FAQS = [
  {
    question: "Can SnapSend recover a secret if lost?",
    answer:
      "No,  and that's the design. Without your link's key fragment, the ciphertext is unreadable to everyone, including us. Once it burns or expires, it's gone from Redis entirely.",
  },
  {
    question: "What if two people open the link at once?",
    answer:
      "The view counter is decremented and the entry deleted in a single atomic Lua script. Exactly the permitted number of views succeed, a race can't produce an extra copy.",
  },
  {
    question: "Can I send files and images?",
    answer:
      "Yes, one file up to 5 MB per secret. The file name, type and contents are packed together and encrypted in your browser, so the server only ever stores ciphertext. Images preview inline after decryption; everything else is a one-click download.",
  },
  {
    question: "Is the QR code as sensitive as the link?",
    answer:
      "Yes, the QR encodes the full URL, key fragment included. Treat a screenshot of it exactly like the secret itself.",
  },
  {
    question: "Why should I trust this more than a promise?",
    answer:
      "Because it isn't a promise. Browsers never transmit URL fragments, that's the web specification. The server can't leak, log, or be subpoenaed for a key it never received.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="relative flex flex-col items-center gap-24 px-6 pb-24 pt-10 sm:gap-28 sm:px-10 sm:pt-14">
      {/* Hero */}
      <section className="relative flex max-w-2xl flex-col items-center gap-5 text-center">
        <AmbientGlow variant="violet" />
        <SectionKicker>The trust model, explained</SectionKicker>
        <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight text-text sm:text-5xl">
          Your secret is encrypted{" "}
          <span className="bg-gradient-to-r from-violet to-cyan bg-clip-text text-transparent">
            before we ever see it.
          </span>
        </h1>
        <p className="max-w-xl text-sm text-text-2 sm:text-base">
          SnapSend is zero-knowledge by architecture, not by promise. Every secret is encrypted
          with <span className="font-mono text-text">AES-256-GCM</span> in your browser, the
          server only ever stores an opaque blob it cannot decrypt.
        </p>
      </section>

      {/* Five steps */}
      <section className="flex w-full max-w-5xl flex-col items-center gap-12">
        <div className="flex max-w-xl flex-col items-center gap-4 text-center">
          <SectionKicker>Five steps</SectionKicker>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-text sm:text-4xl">
            From your keyboard to theirs{" "}
            <span className="bg-gradient-to-r from-violet to-cyan bg-clip-text text-transparent">
              never in plaintext.
            </span>
          </h2>
          <p className="text-sm text-text-2 sm:text-base">
            Here&apos;s the exact lifecycle of a secret, from the moment you hit &quot;Encrypt&quot;
            to the moment it burns.
          </p>
        </div>

        <div className="relative w-full">
          <div
            aria-hidden="true"
            className="absolute left-[19px] top-2 bottom-2 hidden w-px bg-border-soft sm:left-6 sm:block"
          />
          <ol className="flex flex-col gap-8">
            {STEPS.map((step) => (
              <li
                key={step.number}
                className="relative grid grid-cols-1 gap-4 sm:grid-cols-[auto_minmax(0,1fr)_260px] sm:items-start sm:gap-6"
              >
                <span
                  className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-icon border font-mono text-sm font-semibold sm:h-12 sm:w-12 ${
                    step.tone === "ember"
                      ? "border-ember-1/30 bg-ember-1/10 text-ember-1"
                      : "border-violet/30 bg-violet/10 text-violet"
                  }`}
                >
                  {step.number}
                </span>
                <div className="min-w-0">
                  <p className="font-display text-base font-semibold text-text sm:text-lg">
                    {step.title}
                  </p>
                  <p className="mt-1.5 text-sm text-text-2">{step.description}</p>
                </div>
                <pre className="overflow-x-auto rounded-btn border border-border-soft bg-inset px-4 py-3 font-mono text-xs leading-relaxed text-text-2 sm:mt-0">
                  {step.code}
                </pre>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Anatomy of a link */}
      <section className="flex w-full max-w-4xl flex-col items-center gap-8">
        <div className="flex max-w-xl flex-col items-center gap-4 text-center">
          <SectionKicker>Anatomy of a link</SectionKicker>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-text sm:text-4xl">
            One URL, two very different halves.
          </h2>
          <p className="text-sm text-text-2 sm:text-base">
            Everything before the <span className="font-mono text-text">#</span> goes to the
            server. Everything after it never leaves your browser.
          </p>
        </div>

        <Card className="w-full">
          <div className="overflow-x-auto rounded-btn border border-border-soft bg-inset px-4 py-3.5">
            <p className="whitespace-nowrap font-mono text-sm sm:text-base">
              <span className="text-text-3">https://snapsend.app/s/</span>
              <span className="font-semibold text-text">8fJq2xVb</span>
              <span className="font-bold text-cyan">#key=</span>
              <span className="rounded-[4px] bg-violet/20 px-1 py-0.5 text-text">
                X9dKpL2mQ7ZrTnE4wA1sHcU6oB3vNyGf
              </span>
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div>
              <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.15em] text-text-3">
                <span className="h-2 w-2 rounded-[3px] bg-text-3" />
                The address
              </p>
              <p className="mt-2 text-sm text-text-2">
                Public routing. It tells your browser where the app lives, nothing sensitive here.
              </p>
            </div>
            <div>
              <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.15em] text-text-3">
                <span className="h-2 w-2 rounded-[3px] bg-text" />
                The id
              </p>
              <p className="mt-2 text-sm text-text-2">
                A random handle the server uses to look up the ciphertext. Useless on its own, it
                unlocks nothing.
              </p>
            </div>
            <div>
              <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.15em] text-cyan">
                <span className="h-2 w-2 rounded-[3px] bg-cyan" />
                The key
              </p>
              <p className="mt-2 text-sm text-text-2">
                Lives after the #. Browsers strip fragments from every request, the server
                can&apos;t receive it even by accident.
              </p>
            </div>
          </div>
        </Card>
      </section>

      {/* Zero-knowledge, literally */}
      <section className="flex w-full max-w-5xl flex-col items-center gap-8">
        <div className="flex max-w-xl flex-col items-center gap-4 text-center">
          <SectionKicker>Zero-knowledge, literally</SectionKicker>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-text sm:text-4xl">
            What our server sees.{" "}
            <span className="bg-gradient-to-r from-violet to-cyan bg-clip-text text-transparent">
              And what it never can.
            </span>
          </h2>
        </div>

        <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
          <Card>
            <p className="flex items-center gap-2 font-display text-base font-semibold text-text">
              <EyeIcon className="h-4 w-4 text-green" />
              The server sees
            </p>
            <ul className="mt-4 flex flex-col gap-3">
              {SEES_ITEMS.map((item) => (
                <li key={item.label} className="flex items-start gap-2.5 text-sm text-text-2">
                  <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-green" />
                  <span>
                    <span className="font-mono text-text">{item.label}</span> {item.description}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <p className="flex items-center gap-2 font-display text-base font-semibold text-text">
              <EyeOffIcon className="h-4 w-4 text-ember-2" />
              The server never sees
            </p>
            <ul className="mt-4 flex flex-col gap-3">
              {NEVER_ITEMS.map((item) => (
                <li key={item.label} className="flex items-start gap-2.5 text-sm text-text-2">
                  <XIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ember-2" />
                  <span>
                    <span className="font-mono text-text">{item.label}</span> {item.description}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </section>

      {/* Under the hood */}
      <section className="flex w-full max-w-5xl flex-col items-center gap-8">
        <div className="flex max-w-xl flex-col items-center gap-4 text-center">
          <SectionKicker>Under the hood</SectionKicker>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-text sm:text-4xl">
            Built on boring, proven pieces.
          </h2>
        </div>

        <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-3">
          {FEATURES.map((feature) => (
            <Card key={feature.title} className="flex flex-col gap-3">
              <p className="font-mono text-xs uppercase tracking-[0.15em] text-text-3">
                {feature.kicker}
              </p>
              <p className="font-display text-base font-semibold text-text">{feature.title}</p>
              <p className="text-sm text-text-2">{feature.description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="flex w-full max-w-4xl flex-col items-center gap-8">
        <div className="flex max-w-xl flex-col items-center gap-4 text-center">
          <SectionKicker>Common questions</SectionKicker>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-text sm:text-4xl">
            The fine print, honestly.
          </h2>
        </div>

        <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
          {FAQS.map((faq) => (
            <Card key={faq.question}>
              <p className="text-sm font-semibold text-text">
                <span className="text-text-3">Q. </span>
                {faq.question}
              </p>
              <p className="mt-2 text-sm text-text-2">{faq.answer}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="flex max-w-xl flex-col items-center gap-6 text-center">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-text sm:text-4xl">
          Share your first secret in{" "}
          <span className="bg-gradient-to-r from-violet to-cyan bg-clip-text text-transparent">
            under ten seconds.
          </span>
        </h2>
        <p className="text-sm text-text-2 sm:text-base">No account. No install. Nothing left behind.</p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href="/" className={buttonClasses("primary")}>
            Create a secret link <span aria-hidden="true">→</span>
          </Link>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClasses("outline")}
          >
            View source on GitHub
          </a>
        </div>
        <p className="font-mono text-xs uppercase tracking-[0.15em] text-text-3">
          Zero-knowledge · Burn-on-read · No accounts
        </p>
      </section>
    </div>
  );
}
