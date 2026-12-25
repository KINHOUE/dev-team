import { Badge, Card, cx } from '@dev-team/design-system';
import type { DashboardStats } from '../../server/stats';
import { formatFCFA } from '../lib/format';

const CATEGORY_LABELS: Record<string, string> = { homme: 'Homme', femme: 'Femme', enfant: 'Enfant' };
const CHANNEL_LABELS: Record<string, string> = { boutique: 'Boutique', whatsapp: 'WhatsApp' };

function shortDate(iso: string): string {
  return new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
}

function timeOf(iso: string): string {
  return new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

/** Carte indicateur dense (libellé, valeur, sous-titre). */
function Kpi({
  label,
  value,
  sub,
  tone = 'accent',
  icon,
}: {
  label: string;
  value: string;
  sub: string;
  tone?: 'accent' | 'success' | 'info' | 'warning';
  icon: string;
}) {
  const toneClass = {
    accent: 'text-accent-muted bg-accent-soft border-accent-muted/25',
    success: 'text-success bg-success-soft border-success/25',
    info: 'text-info bg-info-soft border-info/25',
    warning: 'text-warning bg-warning-soft border-warning/25',
  }[tone];
  return (
    <Card padding="sm" className="flex flex-col gap-1.5 bg-gradient-to-b from-surface-raised to-surface">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-text-muted sm:text-[11px]">{label}</p>
        <span
          aria-hidden="true"
          className={cx('inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-[11px] font-bold', toneClass)}
        >
          {icon}
        </span>
      </div>
      <p className="whitespace-nowrap text-[22px] font-extrabold leading-none tracking-[-0.02em] text-text tabular-nums sm:text-[26px]">
        {value}
      </p>
      <p className="text-[11px] leading-snug text-text-muted">{sub}</p>
    </Card>
  );
}

/** Histogramme du chiffre d'affaires journalier (14 jours), SVG sans dépendance. */
function RevenueChart({ days }: { days: DashboardStats['byDay'] }) {
  const max = Math.max(1, ...days.map((day) => day.revenueFCFA));
  const width = 560;
  const height = 150;
  const gap = 6;
  const labelSpace = 16;
  const plotHeight = height - labelSpace - 4;
  const barWidth = (width - gap * (days.length - 1)) / days.length;

  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-[11px] text-text-muted">
        <span>Chiffre d’affaires / jour</span>
        <span className="tabular-nums">max {formatFCFA(max)}</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-36 w-full"
        role="img"
        aria-label="Chiffre d’affaires des 14 derniers jours"
      >
        {days.map((day, index) => {
          const barHeight = day.revenueFCFA > 0 ? Math.max(3, Math.round((day.revenueFCFA / max) * plotHeight)) : 2;
          const x = index * (barWidth + gap);
          const y = height - labelSpace - barHeight;
          const isToday = index === days.length - 1;
          return (
            <g key={day.date}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx={3}
                className={day.revenueFCFA === 0 ? 'fill-border' : isToday ? 'fill-accent' : 'fill-accent/55'}
              >
                <title>{`${shortDate(`${day.date}T12:00:00Z`)} : ${day.count} article${day.count > 1 ? 's' : ''} — ${formatFCFA(day.revenueFCFA)}`}</title>
              </rect>
              {index % 2 === (days.length - 1) % 2 ? (
                <text
                  x={x + barWidth / 2}
                  y={height - 3}
                  textAnchor="middle"
                  className="fill-text-muted text-[9px] tabular-nums"
                >
                  {day.date.slice(8)}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/** Répartition des ventes par catégorie (barres horizontales). */
function CategoryBars({ rows }: { rows: DashboardStats['byCategory'] }) {
  const total = Math.max(1, rows.reduce((sum, row) => sum + row.revenueFCFA, 0));
  if (rows.length === 0) return <p className="text-xs text-text-muted">Aucune vente enregistrée.</p>;
  return (
    <ul className="flex flex-col gap-2.5">
      {rows.map((row) => (
        <li key={row.category}>
          <div className="flex items-baseline justify-between gap-2 text-xs">
            <span className="font-semibold text-text">{CATEGORY_LABELS[row.category] ?? row.category}</span>
            <span className="tabular-nums text-text-muted">
              {row.count} art. · {formatFCFA(row.revenueFCFA)}
            </span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-background">
            <div
              className="h-full rounded-full bg-accent"
              style={{ width: `${Math.max(4, Math.round((row.revenueFCFA / total) * 100))}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Tableau de bord : ventes, clients, articles disponibles, activité récente et alertes stock. */
export function AdminDashboard({ stats, demo }: { stats: DashboardStats; demo: boolean }) {
  const trend = stats.sales.trendPct;
  return (
    <div className="flex flex-col gap-4">
      {demo ? (
        <p className="rounded-lg border border-info/30 bg-info-soft px-3 py-2 text-[11px] leading-snug text-text-muted">
          <span className="font-semibold text-info">Ventes et clients : données de démonstration.</span> Aucune vente
          n’est encore enregistrée depuis le site (les commandes passent par WhatsApp). Les articles et leur stock,
          eux, sont réels et alimentent le catalogue public.
        </p>
      ) : null}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi
          label="Ventes"
          value={stats.sales.count.toLocaleString('fr-FR')}
          sub={`${stats.sales.units} article${stats.sales.units > 1 ? 's' : ''} vendu${stats.sales.units > 1 ? 's' : ''} · ${stats.sales.count30} sur 30 j`}
          icon="₣"
        />
        <Kpi
          label="Chiffre d’affaires"
          value={formatFCFA(stats.sales.revenueFCFA)}
          sub={
            trend === null
              ? `30 jours : ${formatFCFA(stats.sales.revenue30FCFA)}`
              : `30 jours : ${formatFCFA(stats.sales.revenue30FCFA)} (${trend >= 0 ? '+' : ''}${trend} %)`
          }
          tone="success"
          icon="↗"
        />
        <Kpi
          label="Clients"
          value={stats.clients.count.toLocaleString('fr-FR')}
          sub={`${stats.clients.new30} nouveau${stats.clients.new30 > 1 ? 'x' : ''} sur 30 jours`}
          tone="info"
          icon="◎"
        />
        <Kpi
          label="Articles disponibles"
          value={`${stats.stock.productsAvailable}/${stats.stock.productsTotal}`}
          sub={`${stats.stock.sizesInStock}/${stats.stock.sizesTotal} pointures en stock${stats.stock.ruptures.length ? ` · ${stats.stock.ruptures.length} en rupture` : ''}`}
          tone="warning"
          icon="▣"
        />
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        <Card padding="sm" className="min-w-0 lg:col-span-2">
          <RevenueChart days={stats.byDay} />
        </Card>
        <Card padding="sm" className="min-w-0">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-text-muted">
            Ventes par catégorie
          </h2>
          <div className="mt-3">
            <CategoryBars rows={stats.byCategory} />
          </div>
        </Card>
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        <Card padding="sm" className="min-w-0 lg:col-span-2">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-text-muted">Dernières ventes</h2>
          {stats.recentSales.length === 0 ? (
            <p className="mt-3 text-xs text-text-muted">Aucune vente enregistrée pour le moment.</p>
          ) : (
            <ul className="mt-2 divide-y divide-border">
              {stats.recentSales.map((sale) => (
                <li key={sale.id} className="flex items-center gap-2 py-2 text-xs">
                  <span className="w-12 shrink-0 tabular-nums text-text-muted">{shortDate(sale.soldAt)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-text">{sale.productName}</span>
                    <span className="block truncate text-[11px] text-text-muted">
                      {sale.customerName ?? 'Client non renseigné'}
                      {sale.size ? ` · P${sale.size}` : ''}
                      {sale.quantity > 1 ? ` · ×${sale.quantity}` : ''}
                    </span>
                  </span>
                  <Badge tone={sale.channel === 'whatsapp' ? 'success' : 'neutral'} className="shrink-0 text-[10px]">
                    {CHANNEL_LABELS[sale.channel] ?? sale.channel}
                  </Badge>
                  <span className="w-20 shrink-0 text-right font-semibold tabular-nums text-text">
                    {formatFCFA(sale.unitPriceFCFA * sale.quantity)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="flex flex-col gap-3">
          <Card padding="sm" className="min-w-0">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-text-muted">Meilleures ventes</h2>
            {stats.topProducts.length === 0 ? (
              <p className="mt-3 text-xs text-text-muted">Pas encore de vente.</p>
            ) : (
              <ol className="mt-2 flex flex-col gap-1.5">
                {stats.topProducts.map((row, index) => (
                  <li key={row.name} className="flex items-baseline gap-2 text-xs">
                    <span className="w-4 shrink-0 font-mono text-[10px] text-text-muted">{index + 1}</span>
                    <span className="min-w-0 flex-1 truncate text-text">{row.name}</span>
                    <span className="shrink-0 font-semibold tabular-nums text-accent-muted">{row.units} u.</span>
                  </li>
                ))}
              </ol>
            )}
          </Card>

          <Card padding="sm" className="min-w-0">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-text-muted">Alertes stock</h2>
            {stats.stock.ruptures.length === 0 ? (
              <p className="mt-3 text-xs text-success">Tous les articles ont au moins une pointure disponible.</p>
            ) : (
              <ul className="mt-2 flex flex-col gap-1.5">
                {stats.stock.ruptures.map((row) => (
                  <li key={row.id} className="flex items-center justify-between gap-2 text-xs">
                    <span className="min-w-0 truncate text-text">{row.name}</span>
                    <Badge tone="danger" className="shrink-0 text-[10px]">
                      rupture
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
