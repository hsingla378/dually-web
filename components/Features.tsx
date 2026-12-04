import type { ReactNode } from "react";
import appOptions from "@/assets/screens/app-options.png";
import devices from "@/assets/screens/settings-devices.png";
import equalizer from "@/assets/screens/settings-equalizer.png";
import profiles from "@/assets/screens/settings-profiles.png";
import { CallDemo } from "./CallDemo";
import { Kbd, Screenshot, Section } from "./ui";

/** A plain list of facts with hairlines: the page's alternative to card grids. */
function Facts({ items }: { items: { title: string; body: ReactNode }[] }) {
  return (
    <dl className="divide-y divide-line border-y border-line">
      {items.map((item) => (
        <div key={item.title} className="py-4">
          <dt className="font-medium">{item.title}</dt>
          <dd className="mt-1 leading-relaxed text-muted">{item.body}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Calls() {
  return (
    <Section
      id="features"
      channel="02"
      label="During calls"
      title="Calls don’t get to turn your music down."
      intro="When a call starts, macOS lowers every other app. Dually keeps the apps it manages at your level, or at a level you pick, and leaves the call app itself alone. Start a call below and compare the modes."
    >
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-14">
        <div>
          <CallDemo />
          <p className="mt-3 text-[13px] leading-relaxed text-muted">
            Simulation. Timings and depths follow Dually’s measurements on a test device; real calls vary by app and device.
          </p>
        </div>
        <Facts
          items={[
            { title: "During calls (the default)", body: "There’s about a second of ducking when a call starts, because macOS reports the call after it has already lowered the sound. Then your level comes back." },
            { title: "Always", body: "No dip at all, at a cost: every playing app is processed all the time, which uses more CPU and keeps macOS’s purple recording indicator on while audio plays." },
            { title: "Your own level, per app", body: "Choose how loud other audio plays during calls, or set an app to “Never lower” so notifications stay audible." },
            { title: "Call detection", body: "Any app using the microphone counts as a call. Dictation and Siri are ignored, and you can mark apps that never count." },
            {
              title: "Tested so far",
              body: "Held the level through a simulated call on a test device. Checks with real FaceTime, Zoom, Teams and WhatsApp calls are still to come. Anti-ducking relies on a macOS function that isn’t documented; if it disappears, Dually says so and everything else keeps working.",
            },
          ]}
        />
      </div>
    </Section>
  );
}

export function Volume() {
  return (
    <Section
      id="volume"
      channel="03"
      label="Volume"
      title="A volume slider for every app."
      intro="Turn one app down, boost a quiet one up to 400 %, or mute it. A limiter keeps boosted audio from clipping, and Dually remembers every app’s settings."
    >
      <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-14">
        <Screenshot
          src={appOptions}
          alt="Dually's options for Music: volume at 74 percent with a level meter, output Same as app, balance, mono, equalizer Bass Boost and the During calls setting"
          caption="One app’s options in the real app."
          sizes="(min-width: 1024px) 540px, 100vw"
        />
        <Facts
          items={[
            { title: "0 to 400 %", body: "A slider curve that follows loudness, with a detent at 100 %. Above that, a look-ahead limiter catches peaks." },
            { title: "Mute without clicks", body: "Muting ramps the sound down instead of cutting it." },
            { title: "Balance and mono", body: "Per app, for one-sided recordings or a single earbud." },
            { title: "Live meters", body: "Real levels for every app Dually is adjusting. Apps it leaves alone show no meter rather than a fake one." },
            { title: "Grouped and remembered", body: "Helper processes, such as a browser’s web content, are grouped under their app, and settings follow the app between launches." },
            {
              title: "One key to undo everything",
              body: (
                <>
                  <span className="mr-2 inline-flex gap-1 align-middle">
                    <Kbd>⌃</Kbd>
                    <Kbd>⌥</Kbd>
                    <Kbd>⌘</Kbd>
                    <Kbd>R</Kbd>
                  </span>
                  gives every app its normal sound back at once.
                </>
              ),
            },
          ]}
        />
      </div>
    </Section>
  );
}

const routes = [
  { app: "Music", mode: "Preferred device", to: ["Headphones"] },
  { app: "Browser", mode: "Preferred device", to: ["Studio Display"] },
  { app: "Podcasts", mode: "Several devices", to: ["Headphones", "MacBook Speakers"] },
  { app: "Meeting", mode: "Same as app", to: ["System output"] },
];

export function Routing() {
  return (
    <Section
      id="routing"
      channel="04"
      label="Routing"
      title="Send each app where you want it."
      intro="Music to your headphones, a video to the display’s speakers, a podcast to two places at once. If a device disconnects, the app falls back to the system output."
    >
      <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-14">
        <div>
          <ul className="divide-y divide-line border-y border-line" aria-label="Example routes">
            {routes.map((r) => (
              <li key={r.app} className="grid grid-cols-[6rem_1fr] items-center gap-4 py-4 sm:grid-cols-[7rem_auto_1fr]">
                <span className="font-medium">{r.app}</span>
                <span className="hidden font-mono text-[11px] tracking-wide text-faint uppercase sm:block">{r.mode} →</span>
                <span className="flex flex-wrap gap-2">
                  {r.to.map((d) => (
                    <span key={d} className="rounded-full border border-line-2 px-3 py-1 text-sm">
                      {d}
                    </span>
                  ))}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <Facts
              items={[
                { title: "Up to four outputs per app", body: "Play one app on several devices at once, or keep it on the system output." },
                { title: "Priorities for your devices", body: "Ordered lists switch the output and input automatically when devices connect or disconnect." },
                { title: "Bluetooth headphones in stereo", body: "When headphones connect, Dually can switch input to the Mac’s microphone, so they don’t drop to call quality. It warns you if they do." },
                { title: "Limits", body: "AirPlay outputs haven’t been tested yet, and apps already playing to an aggregate or multi-output device can’t be processed." },
              ]}
            />
          </div>
        </div>
        <Screenshot src={devices} alt="Dually's Devices settings: output devices with their own volume and EQ, and output and input priority lists" caption="Devices and priorities in the real app." sizes="(min-width: 1024px) 540px, 100vw" />
      </div>
    </Section>
  );
}

export function Equalizer() {
  return (
    <Section
      id="sound"
      channel="05"
      label="Sound"
      title="Tune the sound, per app or everywhere."
      intro="A 10-band graphic or parametric equalizer for the whole Mac, for each output device and for each app, with 17 presets and import from AutoEQ and Equalizer APO for your headphones."
    >
      <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-14">
        <Screenshot src={equalizer} alt="Dually's equalizer for Music with the Bass Boost preset: ten bands, a preamp and the frequency response curve" caption="The equalizer in the real app." sizes="(min-width: 1024px) 540px, 100vw" />
        <Facts
          items={[
            { title: "Graphic or parametric", body: "Ten bands per layer: bells, shelves, pass filters, notch and band pass, plus a preamp. Layers stack, so a headphone correction and a per-app taste can both apply." },
            { title: "Presets", body: "17 built in, your own, and import or export as Dually JSON or AutoEQ / Equalizer APO text." },
            { title: "Night mode", body: "A compressor that narrows the gap between loud and quiet moments, for late-night films." },
            { title: "Loudness levelling and stereo width", body: "Even out apps that play at very different levels, and widen or narrow the stereo image." },
          ]}
        />
      </div>
    </Section>
  );
}

export function Control() {
  return (
    <Section
      id="control"
      channel="06"
      label="Control"
      title="Profiles, shortcuts and rules."
      intro="Save a whole mix as a profile and switch with a shortcut, from the menu bar, or automatically."
    >
      <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-14">
        <Facts
          items={[
            { title: "Profiles", body: "Every app’s volume, output and EQ, the device settings and the anti-ducking mode, saved under one name." },
            { title: "Rules", body: "Switch profile while an app is open, during a call, while a device is connected or on a schedule, and go back when it ends." },
            {
              title: "Global shortcuts",
              body: "Show the panel, mute the microphone, turn anti-ducking on or off, or reset everything. No Accessibility permission needed.",
            },
            {
              title: "Links for Shortcuts and scripts",
              body: (
                <>
                  <code className="font-mono text-[13px] text-fg">dually://</code> links switch profiles, change the anti-ducking mode, pause or reset Dually from the Shortcuts app or a script.
                  Because any app or web page can open a link, links can mute the microphone but can’t unmute it, unless you allow that.
                </>
              ),
            },
          ]}
        />
        <Screenshot src={profiles} alt="Dually's Profiles settings: saved profiles with shortcuts, and automation rules" caption="Profiles and rules in the real app." sizes="(min-width: 1024px) 540px, 100vw" />
      </div>
    </Section>
  );
}
