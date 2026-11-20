import Panel from './Panel';

export interface SummaryMetric { label: string; value: string; hint: string }
export interface SummaryGroup { title: string; items: SummaryMetric[] }

// Hai kết quả chính dùng chung một dải tổng hợp; các chỉ số còn lại đọc theo từng nhóm.
export const ReportHighlights = ({ primary, secondary }: { primary: SummaryMetric[]; secondary: SummaryMetric[] }) => (
  <section aria-label="Tóm tắt kết quả trong kỳ" className="overflow-hidden rounded-2xl border border-line bg-primary-soft">
    <dl className="grid divide-y divide-primary/15 md:grid-cols-2 md:divide-x md:divide-y-0">
      {primary.map((item) => <div key={item.label} className="min-w-0 p-6 sm:p-8">
        <dt className="font-medium text-primary-dark">{item.label}</dt>
        <dd className="mt-3 break-words text-3xl font-semibold tracking-tight text-primary-dark tabular-nums sm:text-4xl">{item.value}</dd>
        <dd className="mt-3 text-sm leading-6 text-muted">{item.hint}</dd>
      </div>)}
    </dl>
    <dl className="grid gap-x-8 border-t border-primary/15 bg-white/65 px-6 py-4 sm:grid-cols-2 sm:px-8">
      {secondary.map((item) => <div key={item.label} className="flex flex-wrap items-baseline justify-between gap-2 py-2">
        <dt className="text-sm text-muted">{item.label}</dt>
        <dd className="text-lg font-semibold tabular-nums" title={item.hint}>{item.value}</dd>
      </div>)}
    </dl>
  </section>
);

export const ReportBreakdown = ({ groups }: { groups: SummaryGroup[] }) => (
  <Panel title="Chi tiết số liệu trong kỳ">
    <div className="grid gap-x-12 gap-y-8 xl:grid-cols-2">
      {groups.map((group) => <section key={group.title} className="min-w-0">
        <h3 className="border-b-2 border-primary/20 pb-3 font-semibold text-primary-dark">{group.title}</h3>
        <dl className="divide-y divide-line">
          {group.items.map((item) => <div key={item.label} className="flex flex-wrap items-start justify-between gap-x-5 gap-y-1 py-4">
            <div className="min-w-0 flex-1 basis-44">
              <dt className="text-sm font-medium">{item.label}</dt>
              <dd className="mt-1 text-xs leading-6 text-muted">{item.hint}</dd>
            </div>
            <dd className="max-w-full break-words text-lg font-semibold tabular-nums">{item.value}</dd>
          </div>)}
        </dl>
      </section>)}
    </div>
  </Panel>
);
