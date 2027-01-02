import { useState } from "react";

const options = [
  ["Understand my spending", "List your monthly expenses, then compare them with your take-home income.", "/expense-planning", "Build my budget"],
  ["Prepare for retirement", "Gather your pension statements and list each income source separately.", "/free/income", "List my income"],
  ["Start saving", "Choose one goal and a date to see how much you would need to set aside.", "/free/goal", "Set my savings goal"],
  ["Help my family", "Decide who should know where your important documents are kept.", "/free/family", "Open my family checklist"],
];

export default function FinancialAssistant() {
  const [choice, select] = useState<number | null>(null);
  const item = choice === null ? null : options[choice];
  return <section className="max-w-2xl mx-auto px-6 py-12 text-slate-900">
    <h1 className="text-3xl font-bold">Personal financial assistant</h1>
    <h2 className="my-5 text-xl">What would you like to do first?</h2>
    <div className="grid gap-3 sm:grid-cols-2">
      {options.map(([title], i) => <button key={title} aria-pressed={choice === i}
        className={"rounded-xl border p-4 text-left " + (choice === i ? "bg-teal-800 text-white" : "bg-white")}
        onClick={() => select(i)}>{title}</button>)}
    </div>
    <div aria-live="polite">{item && <div className="mt-6 rounded-xl bg-teal-50 p-5">
      <p>{item[1]}</p><a className="inline-block mt-4 font-bold underline" href={item[2]}>{item[3]} →</a>
    </div>}</div>
  </section>;
}
