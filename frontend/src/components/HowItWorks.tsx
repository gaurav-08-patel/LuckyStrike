type Step = {
  id: string;
  number: string;
  title: string;
  description: string;
  accent: string;
  chip: string;
  glow: string;
  align: "left" | "right";
};

const steps: Step[] = [
  {
    id: "step-1",
    number: "01",
    title: "Choose campaign",
    description:
      "Buy Modesh Credit from the prize campaign that matches your style.",
    accent: "bg-white",
    chip: "bg-[#123332]",
    glow: "shadow-[0_18px_35px_rgba(20,175,125,0.2)]",
    align: "left",
  },
  {
    id: "step-2",
    number: "02",
    title: "Earn entries",
    description:
      "Every purchase unlocks entries for big-ticket prizes and daily wins.",
    accent: "bg-white",
    chip: "bg-[#123332]",
    glow: "shadow-[0_18px_35px_rgba(239,69,109,0.2)]",
    align: "right",
  },
  {
    id: "step-3",
    number: "03",
    title: "Follow the draw",
    description:
      "Track the live draw and keep an eye on your results in real time.",
    accent: "bg-white",
    chip: "bg-[#123332]",
    glow: "shadow-[0_18px_35px_rgba(93,79,225,0.2)]",
    align: "left",
  },
  {
    id: "step-4",
    number: "04",
    title: "Redeem rewards",
    description:
      "Cash out or shop on the Modesh store with your credited rewards.",
    accent: "bg-white",
    chip: "bg-[#123332]",
    glow: "shadow-[0_18px_35px_rgba(247,90,176,0.2)]",
    align: "right",
  },
];

function HowItWorks() {
  return (
    <section
      id="how"
      className="relative overflow-hidden bg-[#F3EAD8] py-12 sm:py-16 lg:py-20"
    >
      <style>{`
        .how-it-works-grid {
          position: relative;
        }

        .how-it-works-grid::before {
          content: "";
          position: absolute;
          left: 50%;
          top: 32px;
          bottom: 32px;
          width: 4px;
          transform: translateX(-50%);
          background:#FFFFFF;
          border-radius: 9999px;
          display: none;
        }

        @media (min-width: 1024px) {
          .how-it-works-grid::before {
            display: block;
          }
        }
      `}</style>

      <div className="mx-auto w-full max-w-245 px-4 sm:px-6 lg:px-0">
        <div className="mb-10">
          <div className="">
            <h2 className="font-display text-[2.6rem] leading-none text-ink sm:text-[3.4rem]">
              02 — How it works
            </h2>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => {
            const isRight = step.align === "right";
            const isLast = index === steps.length - 1;

            return (
              <div
                key={step.id}
                className="relative"
              >
                {isRight ? <div className="hidden lg:block" /> : null}

                <div
                  className="relative h-full"
                >
                  <div
                    className={`relative overflow-hidden rounded-[24px] border border-[#123332] bg-white ${step.glow} shadow-[0_16px_36px_rgba(18,51,50,0.14)]`}
                  >
                    <div className="flex min-h-[170px] flex-col justify-between gap-5 p-5 sm:p-6">
                      <div className="flex items-center justify-between gap-3">
                        <div
                          className={`inline-flex rounded-full border border-[#123332] ${step.chip} px-3 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-white`}
                        >
                          {step.title}
                        </div>
                        <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#123332] bg-[#FAF6EF] text-sm font-bold text-ink">
                          {step.number}
                        </div>
                      </div>

                      <p className="max-w-[18rem] font-display text-[1.35rem] leading-[1.15] text-ink sm:text-[1.18rem]">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </div>

                {!isRight ? (
                  <div className="hidden items-center justify-center lg:flex">
                    <div className="relative flex h-16 w-16 items-center justify-center">
                      <div className="absolute h-12 w-12 rounded-full border border-[#123332] bg-[#FAF6EF]" />
                      <div className="absolute h-5 w-5 rotate-45 rounded-[6px] border-b border-r-[3px] border-[#123332] bg-[#C9A227]" />
                    </div>
                  </div>
                ) : (
                  <div className="hidden items-center justify-center lg:flex">
                    <div className="relative flex h-16 w-16 items-center justify-center">
                      <div className="absolute h-12 w-12 rounded-full border border-[#123332] bg-[#FAF6EF]" />
                      <div className="absolute h-5 w-5 rotate-45 rounded-[6px] border-b border-l-[3px] border-[#123332] bg-[#C9A227]" />
                    </div>
                  </div>
                )}

                {!isLast && (
                  <div className="flex justify-center lg:hidden">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#123332] bg-[#FAF6EF] shadow-[0_16px_36px_rgba(18,51,50,0.14)]">
                      <div className="h-4 w-4 rotate-45 rounded-[4px] border-b border-r-[3px] border-[#123332] bg-[#C9A227]" />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;
