import { ACCOUNTS_HELP } from "../constants/accounts-help";

/** Explains the three states of an account (on, off, archived) at the end of the page. */
export function AccountsHelp() {
  return (
    <section
      aria-labelledby="accounts-help-heading"
      className="space-y-3 rounded-2xl border border-border bg-card p-4 text-card-foreground"
    >
      <h2 id="accounts-help-heading" className="text-[15px] font-semibold">
        {ACCOUNTS_HELP.title}
      </h2>
      <dl className="space-y-2 text-[13px]">
        {ACCOUNTS_HELP.items.map((item) => (
          <div key={item.term}>
            <dt className="inline font-semibold">{item.term}: </dt>
            <dd className="inline text-muted-foreground">{item.text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
