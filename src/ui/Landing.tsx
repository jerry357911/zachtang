import { DropZone } from '../upload/DropZone';

const STEPS = [
  'Sign in to Amazon and open the "Request Your Data" page in your account privacy settings.',
  'Choose the Amazon Music data category and submit the request.',
  'Confirm the request from the email Amazon sends you.',
  'Wait for the "your data is ready" email. Amazon says this can take a while, sometimes days.',
  'Download the ZIP and drop it in the upload box at the top of this page. No need to unzip it.',
];

export function Landing() {
  return (
    <main className="flex-1">
      <section className="relative overflow-hidden px-6 pt-16 pb-20 sm:pt-28 sm:pb-28">
        <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-flare/70 blur-3xl sm:h-[28rem] sm:w-[28rem]" />
        <div aria-hidden className="pointer-events-none absolute bottom-0 -left-20 h-56 w-56 rounded-full bg-haze/40 blur-3xl" />
        <div className="relative mx-auto grid max-w-5xl gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <p className="mb-6 inline-block -rotate-2 bg-volt px-3 py-1 font-display font-black text-sm tracking-wide text-ink uppercase">
              Your year, replayed
            </p>
            <h1 className="font-display font-black text-[clamp(3rem,13vw,8.5rem)] leading-[0.88] tracking-tight">
              Zach
              <br />
              <span className="text-flare">Tang.</span>
            </h1>
            <p className="mt-8 max-w-xl text-lg text-mute sm:text-xl">
              Turn your Amazon Music data export into a swipeable recap of your listening year. Everything runs in
              this browser. Nothing is uploaded, and there is no account.
            </p>
          </div>
          <DropZone />
        </div>
      </section>

      <section aria-labelledby="how" className="bg-paper px-6 py-16 text-ink sm:py-24">
        <div className="mx-auto max-w-5xl">
          <h2 id="how" className="font-display font-black text-4xl leading-none sm:text-6xl">
            Get your export
          </h2>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step} className="rounded-3xl bg-ink px-6 py-6 text-paper">
                <span className="font-display font-black text-5xl text-volt">{i + 1}</span>
                <p className="mt-3 text-base">{step}</p>
                {i === STEPS.length - 1 && (
                  <a href="#upload" className="mt-4 inline-block font-semibold text-volt underline underline-offset-4">
                    Go to the upload box ↑
                  </a>
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  );
}
