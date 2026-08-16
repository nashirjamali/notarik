"use client";

import { Button } from "@/components/Button";
import { Checkbox } from "@/components/Checkbox";
import { CHIP, DashboardLayout, IconChip } from "@/components/dashboard/DashboardLayout";
import {
  ArrowNarrowDownIcon,
  ArrowNarrowUpIcon,
  CalendarIcon,
  ChevronDownIcon,
  ChevronSelectorVerticalIcon,
  DotsVerticalIcon,
  EyeOffIcon,
  FilterIcon,
  PlusIcon,
  SearchIcon,
  SettingsIcon,
  SwitchVerticalIcon,
} from "@/components/icons";

function Bone({ className }: { className?: string }) {
  return (
    <div
      className={`bg-linear-to-r from-[rgba(223,225,230,0.7)] from-4% via-[rgba(243,244,246,0.7)] via-42% to-[rgba(248,249,251,0.7)] ${className ?? ""}`}
    />
  );
}

function NeutralChip({ children }: { children: string }) {
  return (
    <span className="inline-flex h-6 w-[41px] items-center justify-center rounded-[6px] bg-grey-25">
      <span className="nums text-xs font-semibold tracking-[0.24px] text-grey-300">{children}</span>
    </span>
  );
}

function CurrencyRow({
  flag,
  code,
  flagAlt,
}: {
  flag: string;
  code: string;
  flagAlt: string;
}) {
  return (
    <div className="flex w-full items-stretch overflow-clip rounded-[8px] border border-solid border-border bg-bg">
      <div className="flex items-center gap-2 px-4 py-2">
        <span className="relative size-4 shrink-0 overflow-clip">
          <img alt={flagAlt} src={flag} width={16} height={16} className="size-full" />
        </span>
        <span className="text-sm font-semibold tracking-[0.28px] text-ink">{code}</span>
        <ChevronDownIcon size={16} className="text-ink" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col items-end justify-center gap-1 border-l border-solid border-border px-4 py-2">
        <Bone className="h-[21px] w-[92px] rounded-[6px]" />
        <Bone className="h-[31px] w-[166px] max-w-full rounded-[10px]" />
      </div>
    </div>
  );
}

function StatCard() {
  return (
    <div className="flex h-[89px] w-full flex-col justify-center gap-3 overflow-clip rounded-[12px] border border-solid border-border bg-bg p-4">
      <div className="flex h-[18px] items-center justify-between">
        <Bone className="h-[21px] w-[92px] rounded-[6px]" />
        <DotsVerticalIcon size={20} className="text-ink" />
      </div>
      <div className="flex items-center gap-2">
        <Bone className="h-[31px] min-w-0 flex-1 rounded-[10px] lg:flex-none lg:w-[166px]" />
        <NeutralChip>0.00</NeutralChip>
      </div>
    </div>
  );
}

const TABLE_ROWS = 8;

export function DashboardSkeleton() {
  return (
    <DashboardLayout title="Dashboard" active="dashboard">
          <div className="flex flex-col items-stretch gap-4 lg:flex-row lg:items-start lg:gap-6">
            <div className="flex min-w-0 flex-1 flex-col gap-5">
              <div className="flex items-center gap-4">
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <IconChip label="Add account" size={40} className="rounded-[8px]">
                    <PlusIcon size={16} />
                  </IconChip>
                  <button type="button" className={`flex items-center gap-2 overflow-clip rounded-[8px] px-3.5 py-2.5 ${CHIP}`}>
                    <span className="relative h-4 w-10 shrink-0 overflow-clip">
                      <img alt="Visa" src="/ui/visa.svg" width={40} height={16} className="size-full object-contain" />
                    </span>
                    <Bone className="h-[18px] w-[55px] rounded-[6px]" />
                    <ChevronDownIcon size={16} className="text-ink" />
                  </button>
                  <span aria-hidden className="h-7 w-px bg-border" />
                  <IconChip label="More account actions" size={40} className="rounded-[8px]">
                    <DotsVerticalIcon size={16} />
                  </IconChip>
                </div>
                <IconChip label="Manage Balance" size={40} className="rounded-[8px] lg:hidden">
                  <SettingsIcon size={20} />
                </IconChip>
                <button type="button" className={`hidden h-10 items-center gap-2 overflow-clip rounded-[8px] px-4 lg:flex ${CHIP}`}>
                  <span className="inline-flex size-5 overflow-clip">
                    <SettingsIcon size={20} />
                  </span>
                  <span className="text-sm font-medium tracking-[0.28px] text-ink">Manage Balance</span>
                </button>
              </div>

              <div className="flex flex-col gap-4 lg:grid lg:grid-cols-3">
                <StatCard />
                <StatCard />
                <StatCard />
              </div>

              <section className="flex w-full flex-col gap-6 overflow-clip rounded-[12px] border border-solid border-border bg-bg p-4">
                <div className="flex items-center justify-between gap-3">
                  <Bone className="h-[21px] w-[116px] max-w-[50%] rounded-[6px] lg:w-[265px]" />
                  <div className="flex items-center gap-2">
                    <button type="button" className={`flex h-8 items-center gap-2 overflow-clip rounded-[8px] px-2 lg:px-4 ${CHIP}`}>
                      <CalendarIcon size={20} />
                      <span className="hidden text-sm font-medium tracking-[0.28px] text-ink lg:inline">12 Aug - 19 Aug</span>
                      <ChevronDownIcon size={16} />
                    </button>
                    <IconChip label="Balance options" size={32} className="rounded-[8px]">
                      <DotsVerticalIcon size={16} />
                    </IconChip>
                  </div>
                </div>
                <div className="flex flex-col gap-6 lg:h-[112px] lg:flex-row lg:items-center">
                  <div className="flex min-w-0 flex-1 flex-col gap-4">
                    <div className="flex items-center gap-2">
                      <Bone className="h-11 w-[142px] rounded-[10px] lg:w-[200px]" />
                      <button
                        type="button"
                        aria-label="Hide amount"
                        className={`inline-flex items-center justify-center overflow-clip rounded-[8px] p-2 ${CHIP}`}
                      >
                        <span className="inline-flex size-4 overflow-clip">
                          <EyeOffIcon size={16} />
                        </span>
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <NeutralChip>0.00</NeutralChip>
                      <Bone className="h-[18px] min-w-0 flex-1 rounded-[6px] lg:w-[180px] lg:flex-none" />
                    </div>
                  </div>
                  <div className="flex w-full gap-4 lg:w-[251px] lg:shrink-0 lg:flex-col lg:justify-center">
                    <Button variant="secondary" size="sm" className="min-w-0 flex-1 lg:w-full lg:flex-none" leftIcon={<ArrowNarrowDownIcon size={16} />}>
                      Request
                    </Button>
                    <Button variant="primary" size="sm" className="min-w-0 flex-1 lg:w-full lg:flex-none" leftIcon={<ArrowNarrowUpIcon size={16} />}>
                      Transfer
                    </Button>
                  </div>
                </div>
              </section>

              <section className="flex w-full flex-col gap-4 overflow-clip rounded-[8px] border border-solid border-border p-4">
                <div className="flex items-center justify-between">
                  <Bone className="h-[21px] w-[248px] max-w-[70%] rounded-[6px]" />
                  <IconChip label="Spending options" size={32} className="rounded-[8px]">
                    <DotsVerticalIcon size={16} />
                  </IconChip>
                </div>
                <Bone className="h-4 w-full rounded-[6px]" />
              </section>
            </div>

            <aside className={`isolate flex w-full flex-col gap-4 overflow-clip rounded-[12px] p-4 lg:w-[359px] lg:shrink-0 lg:self-stretch ${CHIP}`}>
              <div className="flex items-center justify-between">
                <Bone className="h-[21px] w-[92px] rounded-[6px]" />
                <IconChip label="Exchange options" size={32} className="rounded-[8px]">
                  <DotsVerticalIcon size={16} />
                </IconChip>
              </div>
              <Bone className="h-[21px] w-[225px] max-w-full rounded-[6px]" />
              <div className="relative flex min-h-0 flex-1 flex-col gap-2">
                <CurrencyRow flag="/ui/flag-us.png" code="USD" flagAlt="United States" />
                <div className="pointer-events-none absolute top-[54px] left-1/2 z-[1] -translate-x-1/2">
                  <button
                    type="button"
                    aria-label="Swap currencies"
                    className={`pointer-events-auto inline-flex size-10 items-center justify-center overflow-clip rounded-[8px] ${CHIP}`}
                  >
                    <span className="inline-flex size-4 overflow-clip">
                      <SwitchVerticalIcon size={16} />
                    </span>
                  </button>
                </div>
                <CurrencyRow flag="/ui/flag-gb.png" code="GBP" flagAlt="United Kingdom" />
                <div className="flex w-full flex-col gap-3 py-4">
                  {Array.from({ length: 3 }, (_, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <Bone className="h-[21px] w-[157px] rounded-[6px]" />
                      <Bone className="h-[21px] w-[84px] rounded-[6px]" />
                    </div>
                  ))}
                </div>
              </div>
              <Button variant="primary" size="md" className="w-full">
                Continue
              </Button>
            </aside>
          </div>

          <section className="flex flex-col overflow-clip rounded-[12px] border border-solid border-border bg-bg pb-2 lg:min-h-[523px]">
            <div className="flex h-16 items-center justify-between border-b border-solid border-border p-4 lg:h-auto lg:p-5">
              <p className="text-sm font-semibold tracking-[0.28px] text-ink lg:hidden">Transactions</p>
              <Bone className="hidden h-[25px] w-[150px] rounded-[6px] lg:block" />
              <div className="flex items-center gap-2">
                <IconChip label="Search transactions" size={32} className="rounded-[8px] lg:hidden">
                  <SearchIcon size={16} />
                </IconChip>
                <label className={`hidden h-8 w-[265px] items-center gap-1.5 overflow-clip rounded-[8px] pr-2 pl-1.5 lg:flex ${CHIP}`}>
                  <span className="inline-flex size-4 shrink-0 overflow-clip text-grey-400">
                    <SearchIcon size={16} />
                  </span>
                  <input
                    type="search"
                    placeholder="Search transaction..."
                    className="min-w-0 flex-1 bg-transparent text-xs font-medium tracking-[0.24px] text-ink outline-none placeholder:text-grey-400"
                  />
                </label>
                <button
                  type="button"
                  aria-label="Filter transactions"
                  className={`inline-flex size-8 items-center justify-center overflow-clip rounded-[8px] ${CHIP}`}
                >
                  <span className="inline-flex size-4 rotate-180 overflow-clip">
                    <FilterIcon size={16} />
                  </span>
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <div className="grid min-w-[656px] grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_48px] lg:min-w-0">
                <div className="flex flex-col">
                  <div className="flex h-10 items-center justify-between border-b border-solid border-border bg-grey-25 px-4">
                    <div className="flex items-center gap-3">
                      <Checkbox aria-label="Select all transactions" />
                      <Bone className="h-[18px] w-[92px] rounded-[6px]" />
                    </div>
                    <ChevronSelectorVerticalIcon size={16} className="text-grey-400" />
                  </div>
                  {Array.from({ length: TABLE_ROWS }, (_, i) => (
                    <div
                      key={i}
                      className={`flex h-14 items-center gap-3 px-4 ${i < TABLE_ROWS - 1 ? "border-b border-solid border-border" : ""} ${i >= 3 ? "hidden lg:flex" : ""}`}
                    >
                      <Checkbox aria-label={`Select transaction ${i + 1}`} />
                      <Bone className="size-6 rounded-full" />
                      <Bone className="h-[21px] w-[92px] rounded-[6px]" />
                    </div>
                  ))}
                </div>
                {(
                  [
                    { head: "w-[92px]", cell: "w-[152px]" },
                    { head: "w-[82px]", cell: "w-[73px]" },
                    { head: "w-[73px]", cell: "w-[58px]" },
                  ] as const
                ).map((col) => (
                  <div key={col.cell} className="flex flex-col">
                    <div className="flex h-10 items-center justify-between border-b border-solid border-border bg-grey-25 px-4">
                      <Bone className={`h-[18px] rounded-[6px] ${col.head}`} />
                      <ChevronSelectorVerticalIcon size={16} className="text-grey-400" />
                    </div>
                    {Array.from({ length: TABLE_ROWS }, (_, i) => (
                      <div
                        key={i}
                        className={`flex h-14 items-center px-4 ${i < TABLE_ROWS - 1 ? "border-b border-solid border-border" : ""} ${i >= 3 ? "hidden lg:flex" : ""}`}
                      >
                        <Bone className={`h-[22px] rounded-[6px] ${col.cell}`} />
                      </div>
                    ))}
                  </div>
                ))}
                <div className="flex flex-col">
                  <div className="h-10 border-b border-solid border-border bg-grey-25" />
                  {Array.from({ length: TABLE_ROWS }, (_, i) => (
                    <div
                      key={i}
                      className={`flex h-14 items-center justify-center px-4 ${i < TABLE_ROWS - 1 ? "border-b border-solid border-border" : ""} ${i >= 3 ? "hidden lg:flex" : ""}`}
                    >
                      <button type="button" aria-label="Row actions" className="inline-flex size-7 items-center justify-center rounded-[6px] text-grey-400 transition-colors duration-150 hover:bg-grey-25 hover:text-ink">
                        <span className="inline-flex size-4 overflow-clip">
                          <DotsVerticalIcon size={16} />
                        </span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
    </DashboardLayout>
  );
}
