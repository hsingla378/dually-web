import { Section } from "./ui";

const problems = [
  { tag: "−30 dB", title: "Your music drops when a meeting starts.", body: "Call apps turn on macOS’s voice processing, and macOS turns every other app down. On Dually’s test device the drop was 30 dB." },
  { tag: "1 slider", title: "One volume for everything.", body: "macOS gives you one slider for the whole Mac, so a loud video and a quiet podcast fight over it." },
  { tag: "0–400 %", title: "One app is too loud, another too quiet.", body: "Apps play at whatever level they like. Some are hard to hear even at full volume." },
  { tag: "1 output", title: "Everything plays in the same place.", body: "Music in your headphones and a video on the display’s speakers isn’t something macOS lets you choose per app." },
];

export function Story() {
  return (
    <Section
      id="why"
      channel="01"
      label="Why Dually"
      title="Why should one app decide what you hear from another?"
      intro={
        <>
          <p>
            “I was on a video call with a friend when a Microsoft Teams meeting came in. I joined it, but I couldn’t hear
            anything in Teams while the other call was still going. That made me wonder why macOS and each app get to decide
            what I hear, instead of me.”
          </p>
          <p className="mt-4">
            Dually started there, and grew into an audio tool for the whole Mac, built on one idea: you decide what you
            hear, how loud it is, and where it plays.
          </p>
        </>
      }
    >
      <ol className="grid border-t border-line sm:grid-cols-2 lg:ml-[15rem]">
        {problems.map((p, i) => (
          <li key={p.title} className={`border-b border-line py-7 sm:py-8 ${i % 2 === 0 ? "sm:pr-10" : "sm:border-l sm:pl-10"}`}>
            <p className="font-mono text-[13px] text-mint">{p.tag}</p>
            <h3 className="mt-3 text-xl font-semibold tracking-tight">{p.title}</h3>
            <p className="mt-2 leading-relaxed text-muted">{p.body}</p>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-sm text-muted lg:ml-[15rem]">
        Two calls at once, the case that started it all, hasn’t been tested with Dually yet. See the{" "}
        <a href="#faq" className="text-fg underline decoration-white/30 underline-offset-4 hover:decoration-mint">
          FAQ
        </a>
        .
      </p>
    </Section>
  );
}
