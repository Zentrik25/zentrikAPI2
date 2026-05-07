export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex items-start justify-between gap-4">
      <div>
        <h1 className="text-[32px] font-semibold leading-[1.10] text-[#1d1d1f]">{title}</h1>
        {description && (
          <p className="mt-1 text-[15px] leading-[1.5] text-[rgba(0,0,0,0.55)]">{description}</p>
        )}
      </div>
      {actions && <div className="ml-auto flex shrink-0 items-center gap-3">{actions}</div>}
    </div>
  );
}
