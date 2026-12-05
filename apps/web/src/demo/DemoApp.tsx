import { useMemo, useState } from 'react';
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
  presetNames,
  useTheme,
  useToast,
  type ThemeInput,
} from '@dev-team/design-system';

/* ------------------------------------------------------------------ */
/* Données fictives : application « Pulse », coach de perte de poids.  */
/* ------------------------------------------------------------------ */

const MEALS = [
  { id: 1, label: 'Petit-déjeuner', detail: 'Avoine, banane, café', kcal: 380, tone: 'success' as const },
  { id: 2, label: 'Déjeuner', detail: 'Poulet grillé, riz, haricots', kcal: 620, tone: 'accent' as const },
  { id: 3, label: 'Collation', detail: 'Yaourt grec, amandes', kcal: 210, tone: 'info' as const },
  { id: 4, label: 'Dîner', detail: 'Soupe de légumes, œufs', kcal: 430, tone: 'warning' as const },
];

const WEEK = [
  { day: 'L', value: 1650, target: 1900 },
  { day: 'M', value: 1820, target: 1900 },
  { day: 'M', value: 1560, target: 1900 },
  { day: 'J', value: 2010, target: 1900 },
  { day: 'V', value: 1740, target: 1900 },
  { day: 'S', value: 1990, target: 1900 },
  { day: 'D', value: 1640, target: 1900 },
];

const WEIGHTS = [
  { date: '28 nov.', kg: 84.2 },
  { date: '30 nov.', kg: 83.7 },
  { date: '3 déc.', kg: 83.4 },
  { date: '5 déc.', kg: 83.1 },
];

const START_KG = 88;
const TARGET_KG = 78;
const CURRENT_KG = WEIGHTS[WEIGHTS.length - 1].kg;
const KCAL_TARGET = 1900;

type TabId = 'today' | 'progress' | 'settings';

function lossPercent(): number {
  return Math.round(((START_KG - CURRENT_KG) / (START_KG - TARGET_KG)) * 100);
}

function todayKcal(): number {
  return MEALS.reduce((sum, meal) => sum + meal.kcal, 0);
}

/* ------------------------------------------------------------------ */
/* Écran                                                              */
/* ------------------------------------------------------------------ */

function PulseApp() {
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();

  const [tab, setTab] = useState<TabId>('today');
  const [filter, setFilter] = useState('all');
  const [period, setPeriod] = useState('week');
  const [loading, setLoading] = useState(false);
  const [reminders, setReminders] = useState(true);
  const [water, setWater] = useState(false);
  const [weighInOpen, setWeighInOpen] = useState(false);
  const [measureOpen, setMeasureOpen] = useState(false);
  const [weightInput, setWeightInput] = useState(String(CURRENT_KG));
  const [saved, setSaved] = useState(false);

  const eaten = todayKcal();
  const remaining = KCAL_TARGET - eaten;
  const progress = lossPercent();

  const visibleMeals = useMemo(() => {
    if (filter === 'all') return MEALS;
    if (filter === 'light') return MEALS.filter((meal) => meal.kcal <= 400);
    return MEALS.filter((meal) => meal.kcal > 400);
  }, [filter]);

  const simulate = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast('Données synchronisées avec la montre.', 'success');
    }, 1600);
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-background px-4 pb-16 pt-4 text-text sm:px-8">
      <div className="mx-auto flex max-w-5xl flex-col gap-5">
        {/* Barre supérieure */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-sm font-bold text-accent-contrast"
            >
              P
            </span>
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-semibold">Pulse</span>
              <span className="text-xs text-text-muted">Démo du design system · données fictives</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Tooltip content="Synchroniser la montre connectée">
              <IconButton label="Synchroniser" variant="secondary" onClick={simulate}>
                ⟳
              </IconButton>
            </Tooltip>
            <Tooltip content="Ajouter une pesée">
              <IconButton label="Ajouter une pesée" onClick={() => setWeighInOpen(true)}>
                ＋
              </IconButton>
            </Tooltip>
            <Tooltip content="Changer de thème : réglage instantané, sans rechargement">
              <IconButton
                label="Changer de thème"
                variant="secondary"
                onClick={() => {
                  const index = presetNames.indexOf(theme.name);
                  const next = presetNames[(index + 1) % presetNames.length];
                  setTheme(next as ThemeInput);
                }}
              >
                ◐
              </IconButton>
            </Tooltip>
          </div>
        </header>

        <Tabs
          items={[
            { id: 'today', label: "Aujourd'hui" },
            { id: 'progress', label: 'Progression' },
            { id: 'settings', label: 'Réglages' },
          ]}
          active={tab}
          onChange={(id) => setTab(id as TabId)}
          ariaLabel="Sections de l'application"
          className="self-start"
        />

        {/* ---------------- Aujourd'hui ---------------- */}
        {tab === 'today' && (
          <div className="flex animate-fade-in flex-col gap-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <Card padding="md" className="flex flex-col gap-1">
                <span className="text-xs uppercase tracking-wide text-text-muted">Poids actuel</span>
                <span className="text-2xl font-semibold tabular-nums">{CURRENT_KG.toFixed(1)} kg</span>
                <span className="text-xs text-success">−{(START_KG - CURRENT_KG).toFixed(1)} kg depuis le début</span>
              </Card>
              <Card padding="md" className="flex flex-col gap-1">
                <span className="text-xs uppercase tracking-wide text-text-muted">Objectif</span>
                <span className="text-2xl font-semibold tabular-nums">{TARGET_KG.toFixed(1)} kg</span>
                <span className="text-xs text-text-muted">
                  encore {(CURRENT_KG - TARGET_KG).toFixed(1)} kg à perdre
                </span>
              </Card>
              <Card padding="md" className="flex flex-col gap-1">
                <span className="text-xs uppercase tracking-wide text-text-muted">Calories restantes</span>
                <span className={remaining >= 0 ? 'text-2xl font-semibold tabular-nums' : 'text-2xl font-semibold tabular-nums text-danger'}>
                  {remaining} kcal
                </span>
                <span className="text-xs text-text-muted">sur {KCAL_TARGET} kcal</span>
              </Card>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <Card padding="md" className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold">Progression vers l'objectif</h2>
                  <Badge tone="accent">{progress} %</Badge>
                </div>
                <Progress value={progress} label="88 kg → 78 kg" showValue tone={progress >= 75 ? 'success' : 'accent'} />
                <Progress value={eaten} max={KCAL_TARGET} label="Calories du jour" showValue tone={eaten > KCAL_TARGET ? 'danger' : 'accent'} />
                <Progress value={6} max={8} label="Verres d'eau" showValue tone="info" />
                <p className="text-xs text-text-muted">
                  Chaque barre utilise le même composant <code className="font-mono">Progress</code> — seule la tonalité change.
                </p>
              </Card>

              <Card padding="md" className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold">Repas du jour</h2>
                  <Select
                    aria-label="Filtrer les repas"
                    value={filter}
                    onChange={(event) => setFilter(event.target.value)}
                    options={[
                      { value: 'all', label: 'Tous' },
                      { value: 'light', label: 'Léger (< 400 kcal)' },
                      { value: 'hearty', label: 'Copieux (> 400 kcal)' },
                    ]}
                    className="h-9 w-44 text-xs"
                  />
                </div>

                {visibleMeals.length === 0 ? (
                  <EmptyState
                    icon={<span className="text-2xl">🥗</span>}
                    title="Aucun repas dans ce filtre"
                    description="Changez de filtre pour voir les autres repas de la journée."
                    action={
                      <Button size="sm" variant="secondary" onClick={() => setFilter('all')}>
                        Tout afficher
                      </Button>
                    }
                  />
                ) : (
                  <ul className="flex flex-col gap-2">
                    {visibleMeals.map((meal) => (
                      <li key={meal.id} className="flex items-center gap-3 rounded-md border border-border px-3 py-2">
                        <Badge tone={meal.tone}>{meal.kcal}</Badge>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm">{meal.label}</span>
                          <span className="block truncate text-xs text-text-muted">{meal.detail}</span>
                        </span>
                        <Tooltip content="Retirer ce repas du journal">
                          <IconButton label={`Supprimer ${meal.label}`} variant="danger">
                            ✕
                          </IconButton>
                        </Tooltip>
                      </li>
                    ))}
                  </ul>
                )}

                <Button
                  variant="secondary"
                  onClick={() => toast('Repas ajouté au journal.', 'info')}
                >
                  Ajouter un repas
                </Button>
              </Card>
            </div>

            <Card padding="md" className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold">Rappel de pesée</span>
                <span className="text-xs text-text-muted">Chaque matin à 7 h, une notification douce.</span>
              </div>
              <Switch checked={reminders} onChange={setReminders} label="Activer" />
            </Card>
          </div>
        )}

        {/* ---------------- Progression ---------------- */}
        {tab === 'progress' && (
          <div className="flex animate-fade-in flex-col gap-4">
            <Card padding="md" className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold">Calories des 7 derniers jours</h2>
                <Select
                  aria-label="Période"
                  value={period}
                  onChange={(event) => setPeriod(event.target.value)}
                  options={[
                    { value: 'week', label: 'Cette semaine' },
                    { value: 'month', label: 'Ce mois' },
                  ]}
                  className="h-9 w-40 text-xs"
                />
              </div>

              {loading ? (
                <div className="flex items-end gap-2" aria-busy="true">
                  {WEEK.map((day) => (
                    <Skeleton key={day.day} className="h-24 flex-1" />
                  ))}
                </div>
              ) : (
                <div className="flex items-end gap-2">
                  {WEEK.map((day, index) => {
                    // Échelle relative au maximum de la semaine : les écarts restent lisibles.
                    const max = Math.max(...WEEK.map((entry) => entry.value));
                    const ratio = Math.max(8, Math.round((day.value / max) * 80));
                    const over = day.value > day.target;
                    return (
                      <div key={`${day.day}-${index}`} className="flex flex-1 flex-col items-center gap-1">
                        <span className="text-[10px] tabular-nums text-text-muted">{day.value}</span>
                        <div className="flex h-24 w-full items-end overflow-hidden rounded-md bg-surface-raised">
                          <div
                            className={over ? 'w-full rounded-t-md bg-warning transition-[height] duration-slow' : 'w-full rounded-t-md bg-accent transition-[height] duration-slow'}
                            style={{ height: `${ratio}%` }}
                          />
                        </div>
                        <span className="text-[11px] text-text-muted">{day.day}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={simulate}>
                  Simuler un chargement
                </Button>
                <span className="text-xs text-text-muted">
                  Les barres grises sont des <code className="font-mono">Skeleton</code>.
                </span>
              </div>
            </Card>

            <div className="grid gap-4 lg:grid-cols-2">
              <Card padding="md" className="flex flex-col gap-3">
                <h2 className="text-sm font-semibold">Dernières pesées</h2>
                <ul className="flex flex-col gap-2">
                  {WEIGHTS.map((entry, index) => (
                    <li key={entry.date} className="flex items-center justify-between gap-2 text-sm">
                      <span className="text-text-muted">{entry.date}</span>
                      <span className="tabular-nums">{entry.kg.toFixed(1)} kg</span>
                      <Badge tone={index === 0 ? 'neutral' : entry.kg < WEIGHTS[index - 1].kg ? 'success' : 'warning'}>
                        {index === 0 ? 'départ' : entry.kg < WEIGHTS[index - 1].kg ? '↓' : '↑'}
                      </Badge>
                    </li>
                  ))}
                </ul>
                <Button variant="secondary" onClick={() => setWeighInOpen(true)}>
                  Nouvelle pesée
                </Button>
              </Card>

              <Card padding="md" className="flex flex-col gap-3">
                <h2 className="text-sm font-semibold">Rythme actuel</h2>
                <Progress value={0.7} max={1} label="Régularité des repas" showValue tone="success" />
                <Progress value={4} max={7} label="Séances de sport" showValue />
                <Progress value={12} max={30} label="Jours d'affilée" showValue tone="info" />
                <p className="text-xs text-text-muted">
                  Objectif : 0,5 kg par semaine. Vous êtes à <strong className="text-text">0,6 kg</strong> — bon rythme.
                </p>
              </Card>
            </div>
          </div>
        )}

        {/* ---------------- Réglages ---------------- */}
        {tab === 'settings' && (
          <div className="flex animate-fade-in flex-col gap-4">
            <Card padding="md" className="flex flex-col gap-4">
              <h2 className="text-sm font-semibold">Mon profil</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <Input label="Objectif de poids (kg)" defaultValue={String(TARGET_KG)} inputMode="decimal" />
                <Select
                  label="Niveau d'activité"
                  defaultValue="moderate"
                  options={[
                    { value: 'low', label: 'Sédentaire' },
                    { value: 'moderate', label: 'Modéré — 3 séances / semaine' },
                    { value: 'high', label: 'Intense — 5 séances ou plus' },
                  ]}
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  onClick={() => {
                    setSaved(true);
                    toast('Profil enregistré.', 'success');
                  }}
                >
                  Enregistrer
                </Button>
                {saved && <Badge tone="success">enregistré</Badge>}
                <Tooltip content="Vos données restent sur votre appareil dans cette démo">
                  <IconButton label="À propos des données" variant="secondary">
                    ?
                  </IconButton>
                </Tooltip>
              </div>
            </Card>

            <Card padding="md" className="flex flex-col gap-4">
              <h2 className="text-sm font-semibold">Rappels</h2>
              <Switch
                checked={reminders}
                onChange={setReminders}
                label="Pesée du matin"
                description="Une notification à 7 h, désactivable à tout moment"
              />
              <Switch
                checked={water}
                onChange={setWater}
                label="Hydratation"
                description="Rappel toutes les deux heures entre 9 h et 19 h"
              />
            </Card>

            <Card padding="md" className="flex flex-col gap-3">
              <h2 className="text-sm font-semibold">Thème</h2>
              <div className="flex flex-wrap gap-2">
                {presetNames.map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setTheme(name as ThemeInput)}
                    aria-pressed={theme.name === name}
                    className={
                      theme.name === name
                        ? 'rounded-md border border-accent bg-accent px-3 py-1.5 text-xs font-medium text-accent-contrast'
                        : 'rounded-md border border-border px-3 py-1.5 text-xs font-medium text-text-muted hover:border-border-strong hover:text-text'
                    }
                  >
                    {name}
                  </button>
                ))}
              </div>
              <p className="text-xs text-text-muted">
                7 thèmes, contraste vérifié AA sur chacun — le changement est instantané.
              </p>
            </Card>

            <Card padding="md" className="flex flex-col gap-3">
              <h2 className="text-sm font-semibold">Zone sensible</h2>
              <Button variant="danger" onClick={() => setMeasureOpen(true)}>
                Réinitialiser mes données
              </Button>
            </Card>
          </div>
        )}
      </div>

      {/* Fenêtre : nouvelle pesée */}
      <Dialog
        open={weighInOpen}
        onClose={() => setWeighInOpen(false)}
        title="Nouvelle pesée"
        description="La valeur est arrondie au dixième de kilo."
        footer={
          <>
            <Button variant="secondary" onClick={() => setWeighInOpen(false)}>
              Annuler
            </Button>
            <Button
              onClick={() => {
                setWeighInOpen(false);
                toast(`Pesée enregistrée : ${weightInput} kg.`, 'success');
              }}
            >
              Enregistrer
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <Input
            label="Poids (kg)"
            value={weightInput}
            onChange={(event) => setWeightInput(event.target.value)}
            inputMode="decimal"
            autoFocus
          />
          <Select
            label="Moment"
            defaultValue="morning"
            options={[
              { value: 'morning', label: 'Le matin, à jeun' },
              { value: 'evening', label: 'Le soir' },
            ]}
          />
          <p className="text-xs text-text-muted">
            Pesez-vous toujours dans les mêmes conditions pour suivre une tendance fiable.
          </p>
        </div>
      </Dialog>

      {/* Fenêtre : confirmation destructive */}
      <Dialog
        open={measureOpen}
        onClose={() => setMeasureOpen(false)}
        title="Réinitialiser toutes les données ?"
        description="Cette action est irréversible dans une vraie application."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setMeasureOpen(false)}>
              Conserver
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setMeasureOpen(false);
                toast('Démo : rien n’a été supprimé.', 'warning');
              }}
            >
              Tout réinitialiser
            </Button>
          </>
        }
      >
        <p className="text-sm text-text">
          Vous perdriez votre historique de pesées, vos repas et vos objectifs. Ici, la démo ne
          supprime rien : seul le retour visuel est montré.
        </p>
      </Dialog>
    </div>
  );
}

export default function DemoApp() {
  return (
    <ThemeProvider theme="dark">
      <ToastProvider>
        <PulseApp />
      </ToastProvider>
    </ThemeProvider>
  );
}
