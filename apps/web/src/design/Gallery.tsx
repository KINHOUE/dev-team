import { useState } from 'react';
import {
  Badge,
  Button,
  Card,
  Dialog,
  EmptyState,
  IconButton,
  Input,
  Progress,
  Select,
  Skeleton,
  Switch,
  Tabs,
  ThemeProvider,
  ToastProvider,
  Tooltip,
  auditTheme,
  summarizeContrast,
  presetNames,
  spacing,
  radius,
  fontSize,
  shadows,
  duration,
  easing,
  useTheme,
  useToast,
  type ThemeInput,
} from '@dev-team/design-system';

/** Bloc de section homogène. */
function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <header className="flex flex-col gap-0.5">
        <h2 className="text-sm font-semibold text-text">{title}</h2>
        {hint && <p className="text-xs text-text-muted">{hint}</p>}
      </header>
      <Card padding="md" className="flex flex-col gap-4">
        {children}
      </Card>
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2 border-b border-border pb-4 last:border-0 last:pb-0">
      <span className="text-xs uppercase tracking-wide text-text-muted">{label}</span>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  );
}

const COLOR_ROLES = [
  'background',
  'surface',
  'surfaceRaised',
  'text',
  'textMuted',
  'border',
  'borderStrong',
  'accent',
  'accentHover',
  'accentMuted',
  'accentSoft',
  'accentContrast',
  'success',
  'successSoft',
  'warning',
  'warningSoft',
  'danger',
  'dangerSoft',
  'info',
  'infoSoft',
] as const;

function Shell() {
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [tab, setTab] = useState('alpha');
  const [selectValue, setSelectValue] = useState('transport');
  const [notify, setNotify] = useState(true);

  const checks = auditTheme(theme.tokens);
  const summary = summarizeContrast(checks);

  return (
    <div className="min-h-screen overflow-x-hidden bg-background px-4 py-6 text-text sm:px-8">
      <div className="mx-auto flex max-w-5xl flex-col gap-8">
        <header className="flex flex-col gap-3">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-xl font-semibold">Design system — galerie vivante</h1>
              <p className="text-sm text-text-muted">
                {presetNames.length} thèmes · tokens, composants et contrôle de contraste WCAG
              </p>
            </div>
            <a className="text-xs text-accent-muted underline" href="/">
              ← Retour à l'application
            </a>
          </div>
          <Tabs
            items={presetNames.map((name) => ({ id: name, label: name }))}
            active={theme.name}
            onChange={(name) => setTheme(name as ThemeInput)}
            ariaLabel="Thème"
            className="self-start"
          />
        </header>

        <Section
          title={`Contraste WCAG AA — thème « ${theme.name} »`}
          hint={`${summary.total - summary.failures}/${summary.total} couples conformes (texte 4.5:1, interface 3:1)`}
        >
          <div className="grid gap-1.5 sm:grid-cols-2">
            {checks.map((check) => (
              <div
                key={check.label}
                className="flex items-center justify-between gap-2 rounded border border-border px-2 py-1.5 text-xs"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 rounded border border-border-strong"
                    style={{ backgroundColor: check.foreground }}
                  />
                  <span className="truncate text-text">{check.label}</span>
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  <span className="tabular-nums text-text-muted">
                    {check.ratio.toFixed(2)}:1
                  </span>
                  <Badge
                    tone={check.usage === 'decorative' ? 'neutral' : check.pass ? 'success' : 'danger'}
                  >
                    {check.usage === 'decorative' ? 'info' : check.pass ? 'AA' : `< ${check.min}`}
                  </Badge>
                </span>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Rôles de couleur" hint="Aucune couleur en dur : tout passe par ces rôles.">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {COLOR_ROLES.map((role) => (
              <div key={role} className="flex flex-col gap-1 rounded border border-border p-2">
                <span
                  aria-hidden="true"
                  className="h-10 w-full rounded border border-border-strong"
                  style={{ backgroundColor: theme.tokens[role] }}
                />
                <span className="text-xs text-text">{role}</span>
                <span className="font-mono text-[10px] uppercase text-text-muted">
                  {theme.tokens[role]}
                </span>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Typographie" hint="Échelle unique — line-height inclus dans chaque token.">
          {Object.entries(fontSize).map(([key, size]) => {
            return (
              <div key={key} className="flex items-baseline gap-4">
                <span className="w-16 shrink-0 text-xs text-text-muted">{key}</span>
                <span style={{ fontSize: size.size, lineHeight: size.lineHeight }} className="text-text">
                  Suivre ses dépenses sans effort
                </span>
                <span className="ml-auto shrink-0 font-mono text-[10px] text-text-muted">
                  {size.size}
                </span>
              </div>
            );
          })}
        </Section>

        <Section title="Espacements, rayons, ombres" hint="Base 4 px, rayons et ombres calibrés pour le mode sombre.">
          <div className="flex flex-wrap items-end gap-3">
            {Object.entries(spacing).map(([key, value]) => (
              <div key={key} className="flex flex-col items-center gap-1">
                <span className="bg-accent" style={{ width: value, height: 12 }} />
                <span className="text-[10px] text-text-muted">{key}</span>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {Object.entries(radius).map(([key, value]) => (
              <div key={key} className="flex flex-col items-center gap-1">
                <span
                  className="h-10 w-10 border border-border bg-surface-raised"
                  style={{ borderRadius: value }}
                />
                <span className="text-[10px] text-text-muted">{key}</span>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {Object.entries(shadows).map(([key, value]) => (
              <div
                key={key}
                className="flex h-14 w-24 items-center justify-center rounded-md bg-surface text-[10px] text-text-muted"
                style={{ boxShadow: value }}
              >
                {key}
              </div>
            ))}
          </div>
        </Section>

        <Section title="Boutons" hint="4 variantes × 3 tailles, focus clavier visible partout.">
          <Row label="Variantes">
            <Button variant="primary">Enregistrer</Button>
            <Button variant="secondary">Annuler</Button>
            <Button variant="ghost">Ignorer</Button>
            <Button variant="danger">Supprimer</Button>
            <Button variant="primary" disabled>
              Désactivé
            </Button>
          </Row>
          <Row label="Tailles">
            <Button size="sm">Petit</Button>
            <Button size="md">Moyen</Button>
            <Button size="lg">Grand</Button>
          </Row>
          <Row label="Icônes">
            <IconButton label="Modifier">✎</IconButton>
            <IconButton label="Supprimer" variant="danger">
              🗑
            </IconButton>
            <Tooltip content="Le libellé est lu par les lecteurs d'écran">
              <IconButton label="Aide" variant="secondary">
                ?
              </IconButton>
            </Tooltip>
          </Row>
        </Section>

        <Section title="Formulaires" hint="Label lié, erreur annoncée, cible tactile ≥ 40 px.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Montant" placeholder="5 000" inputMode="numeric" />
            <Input label="Email" defaultValue="faux@exemple" error="Cette adresse est déjà utilisée." />
            <Select
              label="Catégorie"
              value={selectValue}
              onChange={(event) => setSelectValue(event.target.value)}
              options={[
                { value: 'alimentation', label: 'Alimentation' },
                { value: 'transport', label: 'Transport' },
                { value: 'loisirs', label: 'Loisirs' },
              ]}
            />
            <div className="flex flex-col justify-end">
              <Switch
                checked={notify}
                onChange={setNotify}
                label="Notifications push"
                description="Rappels d'échéance et alertes de budget"
              />
            </div>
          </div>
        </Section>

        <Section title="Onglets, progression, états" hint="Composants de structure et de retour d'état.">
          <Row label="Onglets (flèches clavier)">
            <Tabs
              items={[
                { id: 'alpha', label: 'Semaine', badge: 3 },
                { id: 'beta', label: 'Mois' },
                { id: 'gamma', label: 'Année' },
              ]}
              active={tab}
              onChange={setTab}
              ariaLabel="Période"
            />
            <Badge tone="accent">actif : {tab}</Badge>
          </Row>
          <Row label="Progression">
            <div className="grid w-full gap-3 sm:grid-cols-3">
              <Progress value={42} label="Budget" showValue />
              <Progress value={88} tone="warning" label="Alerte" showValue />
              <Progress value={112} max={100} tone="danger" label="Dépassement" showValue />
            </div>
          </Row>
          <Row label="Badges">
            <Badge>Neutre</Badge>
            <Badge tone="accent">Accent</Badge>
            <Badge tone="success">Succès</Badge>
            <Badge tone="warning">Alerte</Badge>
            <Badge tone="danger">Erreur</Badge>
            <Badge tone="info">Info</Badge>
          </Row>
          <Row label="Chargement">
            <div className="flex w-full flex-col gap-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-20 w-full" />
            </div>
          </Row>
        </Section>

        <Section title="Dialog, toast, état vide" hint="Les trois retours les plus utilisés dans une app.">
          <Row label="Dialog">
            <Button onClick={() => setDialogOpen(true)}>Ouvrir une fenêtre</Button>
            <span className="text-xs text-text-muted">
              Échap, clic sur le fond, focus piégé, focus restitué
            </span>
          </Row>
          <Row label="Toast">
            <Button variant="secondary" onClick={() => toast('Dépense enregistrée.', 'success')}>
              Succès
            </Button>
            <Button variant="secondary" onClick={() => toast('Budget dépassé de 12 %.', 'warning')}>
              Alerte
            </Button>
            <Button variant="secondary" onClick={() => toast('Connexion perdue.', 'danger')}>
              Erreur
            </Button>
          </Row>
          <Row label="État vide">
            <EmptyState
              className="w-full"
              icon={<span className="text-2xl">🗂</span>}
              title="Aucune dépense ce mois"
              description="Ajoutez une première dépense pour voir la répartition par catégorie."
              action={<Button size="sm">Ajouter une dépense</Button>}
            />
          </Row>
        </Section>

        <Section title="Mouvement" hint="Durées et courbes uniques ; coupées si prefers-reduced-motion.">
          <div className="grid gap-3 sm:grid-cols-3">
            {Object.entries(duration)
              .filter(([key]) => key !== 'instant' && key !== 'slower')
              .map(([key, value]) => (
                <div
                  key={key}
                  className="group flex cursor-default flex-col gap-1 rounded-md border border-border p-3 transition-colors duration-base hover:border-accent hover:bg-surface-raised"
                >
                  <span className="text-xs text-text">{key}</span>
                  <span className="font-mono text-[10px] text-text-muted">{value}</span>
                  <span className="mt-1 h-1 w-6 rounded-full bg-accent transition-[width] duration-slow group-hover:w-full" />
                </div>
              ))}
          </div>
          <p className="text-xs text-text-muted">
            Courbe standard : <code className="font-mono">{easing.standard}</code>
          </p>
        </Section>
      </div>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Fenêtre modale du design system"
        description="Titre lié, description lue par les lecteurs d'écran, focus piégé."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>
              Annuler
            </Button>
            <Button
              onClick={() => {
                setDialogOpen(false);
                toast('Confirmé.', 'success');
              }}
            >
              Confirmer
            </Button>
          </>
        }
      >
        <p className="text-sm text-text">
          Le contenu défile indépendamment de la page. La tabulation reste dans cette fenêtre, et la
          fermeture rend le focus à l'élément qui l'avait ouvert.
        </p>
      </Dialog>
    </div>
  );
}

export default function Gallery() {
  return (
    <ThemeProvider theme="dark">
      <ToastProvider>
        <Shell />
      </ToastProvider>
    </ThemeProvider>
  );
}
