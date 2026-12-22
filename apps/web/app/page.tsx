import { Show, UserButton } from "@clerk/nextjs";
import { Suspense } from "react";
import { Logo } from "@/shared/components/ui";
import { HomeAction } from "@/features/auth";
import { PublicToolList } from "@/features/tools";

const steps = [
  ["Ask for the dates you need", "Pick a tool and send a request to the neighbor who owns it."],
  ["The owner decides", "Nothing leaves the shed until the owner approves. You get a message either way."],
  ["Bring it back", "Forgot the date? A reminder goes out each day until the tool is returned."],
];

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-5">
      <header className="sticky top-0 z-10 flex items-center justify-between bg-paper py-5">
        <Logo />
        <Suspense>
          <Show when="signed-in"><UserButton /></Show>
        </Suspense>
      </header>
      <main className="pb-20">
        <section className="grid items-end gap-6 pt-8 pb-10 lg:grid-cols-[3fr_2fr] lg:gap-12 lg:pt-14">
          <h1 className="font-display text-5xl leading-[1.05] text-balance sm:text-6xl lg:text-7xl">
            Borrow what you need. <span className="text-ember">Lend what you don’t.</span>
          </h1>
          <div>
            <p className="mb-6 max-w-prose text-lg text-muted">
              LendLoop is the shared tool shed for your neighborhood. See what is hanging on the board, then ask to borrow it.
            </p>
            <HomeAction />
          </div>
        </section>
        <section aria-labelledby="board" className="pegboard rounded-3xl px-5 py-8 sm:px-10">
          <h2 id="board" className="mb-8 inline-block rounded-lg bg-forest px-4 py-2 font-semibold text-white">
            Available tools
          </h2>
          <PublicToolList />
        </section>
        <section aria-labelledby="how" className="pt-16">
          <h2 id="how" className="font-display text-3xl">How a loan works</h2>
          <ol className="mt-6 grid gap-8 md:grid-cols-3">
            {steps.map(([title, text]) => (
              <li key={title} className="border-t-2 border-forest pt-4">
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="mt-1 text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>
    </div>
  );
}
