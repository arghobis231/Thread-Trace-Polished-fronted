import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Boxes, GitBranch, Plus, RefreshCw, ShieldCheck } from 'lucide-react';
import { traceabilityApi } from '../api/traceability';
import { lotsApi } from '../api/lots';
import { organizationsApi } from '../api/organizations';
import { facilitiesApi } from '../api/facilities';
import { ApiError } from '../api/client';
import { PageHeader } from '../components/PageHeader';
import { StatusIndicator } from '../components/StatusIndicator';
import { EmptyState, ErrorBanner } from '../components/DataStates';
import { useToast } from '../context/ToastContext';
import { DEMO_DEFAULTS } from '../utils/demoDefaults';
import {
  formatDateTime,
  formatEnumLabel,
  formatInteger,
  formatNumber,
} from '../utils/formatters';
import type {
  CreateProcessEventRequest,
  Facility,
  Organization,
  ProcessEvent,
  ProductionLot,
} from '../types/api';
import garmentEditorialImg from '../assets/images/garment_passport_editorial_1797319901321.jpg';

const PROCESS_TYPES = [
  'CUTTING',
  'SEWING',
  'WASHING_DYEING',
  'FINISHING',
  'PACKING',
];

function localDateTimeValue() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 16);
}

export function TraceabilityPage() {
  const toast = useToast();

  const [lots, setLots] = useState<ProductionLot[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [events, setEvents] = useState<ProcessEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<{ message: string; endpoint?: string } | null>(null);

  const [processTypeCode, setProcessTypeCode] = useState('CUTTING');
  const [facilityId, setFacilityId] = useState<string>(DEMO_DEFAULTS.facilityId);
  const [inputLotId, setInputLotId] = useState('');
  const [outputLotId, setOutputLotId] = useState('');
  const [inputMass, setInputMass] = useState('');
  const [outputMass, setOutputMass] = useState('');
  const [lossMass, setLossMass] = useState('0');
  const [occurredAt, setOccurredAt] = useState(localDateTimeValue());

  const brandId = DEMO_DEFAULTS.brandId;

  const facilitiesMap = useMemo(() => {
    const map = new Map<string, Facility>();
    facilities.forEach((f) => map.set(f.id, f));
    return map;
  }, [facilities]);

  const loadData = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);

      try {
        const [lotRows, eventRows, organizations] = await Promise.all([
          lotsApi.listByBrand(brandId, signal),
          traceabilityApi.listEvents(brandId, signal),
          organizationsApi.list({}, signal),
        ]);

        setLots(lotRows);
        setEvents(eventRows);

        const facilityResults = await Promise.allSettled(
          organizations.map((org: Organization) =>
            facilitiesApi.listByOrganization(org.id, {}, signal)
          )
        );

        const facilityRows = facilityResults.flatMap((result) =>
          result.status === 'fulfilled' ? result.value : []
        );

        setFacilities(facilityRows);

        if (
          facilityRows.length > 0 &&
          !facilityRows.some((facility) => facility.id === facilityId)
        ) {
          setFacilityId(facilityRows[0].id);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;

        setError({
          message: err instanceof Error ? err.message : 'Unable to load traceability data.',
          endpoint: err instanceof ApiError ? err.endpoint : undefined,
        });
      } finally {
        setLoading(false);
      }
    },
    [brandId, facilityId]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadData(controller.signal);
    return () => controller.abort();
  }, [loadData]);

  const inputLot = useMemo(
    () => lots.find((lot) => lot.id === inputLotId),
    [lots, inputLotId]
  );

  const outputLot = useMemo(
    () => lots.find((lot) => lot.id === outputLotId),
    [lots, outputLotId]
  );

  const canRecord =
    lots.length >= 2 &&
    inputLotId !== '' &&
    outputLotId !== '' &&
    inputLotId !== outputLotId &&
    facilityId !== '' &&
    Number(inputMass) > 0 &&
    Number(outputMass) > 0 &&
    Number(lossMass) >= 0 &&
    occurredAt !== '';

  const handleCreateEvent = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!canRecord) {
      toast.error(
        'Check event details',
        'Select different input and output lots and enter valid quantities.'
      );
      return;
    }

    const payload: CreateProcessEventRequest = {
      brandId,
      facilityId,
      processTypeCode,
      occurredAt: new Date(occurredAt).toISOString(),
      recordedLossMassKg: Number(lossMass),
      participations: [
        {
          lotId: inputLotId,
          direction: 'INPUT',
          massKg: Number(inputMass),
        },
        {
          lotId: outputLotId,
          direction: 'OUTPUT',
          massKg: Number(outputMass),
        },
      ],
    };

    setSubmitting(true);

    try {
      const created = await traceabilityApi.createEvent(payload);
      toast.success(
        'Production event recorded',
        `Event #${created.chainSequence} was finalized successfully.`
      );

      setInputMass('');
      setOutputMass('');
      setLossMass('0');
      setInputLotId('');
      setOutputLotId('');
      await loadData();
    } catch (err) {
      toast.error(
        'Could not record event',
        err instanceof Error ? err.message : 'The event request failed.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const hashChainedCount = events.filter((event) => event.finalized && event.eventHash).length;

  const eventMassSummary = useMemo(() => {
    const totalInput = events.reduce((acc, ev) => acc + (Number(ev.totalInputMassKg) || 0), 0);
    const totalOutput = events.reduce((acc, ev) => acc + (Number(ev.totalOutputMassKg) || 0), 0);
    const totalLoss = events.reduce((acc, ev) => acc + (Number(ev.recordedLossMassKg) || 0), 0);
    const validCount = events.filter(
      (ev) => ev.massBalanceStatus.toUpperCase() === 'VALID'
    ).length;
    const flaggedCount = events.filter(
      (ev) => ev.massBalanceStatus.toUpperCase() === 'FLAGGED'
    ).length;
    const yieldPct = totalInput > 0 ? Math.min(100, Math.round((totalOutput / totalInput) * 100)) : 0;
    const lossPct = totalInput > 0 ? Math.min(100, Math.round((totalLoss / totalInput) * 100)) : 0;

    return {
      totalInput,
      totalOutput,
      totalLoss,
      validCount,
      flaggedCount,
      yieldPct,
      lossPct,
    };
  }, [events]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Traceability"
        description="Record production transformation events and inspect the chronological hash-chained event ledger."
        breadcrumbs={[
          { label: 'Dashboard', to: '/' },
          { label: 'Traceability' },
        ]}
        actions={
          <button
            type="button"
            onClick={() => loadData()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-3.5 py-2 text-sm font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)] disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 text-[var(--tt-text-muted)] ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            Refresh
          </button>
        }
      />

      {error ? (
        <ErrorBanner
          title="Could not load traceability data"
          message={error.message}
          endpoint={error.endpoint}
          onRetry={() => loadData()}
        />
      ) : (
        <>
          {/* Summary Strip */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-5 shadow-[var(--tt-shadow-card)]">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-[var(--tt-text-muted)]">Registered Lots</p>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--tt-border)] bg-[var(--tt-surface-warm)] text-[var(--tt-text-muted)]">
                  <Boxes className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold text-[var(--tt-text)] tabular-nums">
                {formatInteger(lots.length)}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-5 shadow-[var(--tt-shadow-card)]">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-[var(--tt-text-muted)]">Recorded Events</p>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--tt-border)] bg-[var(--tt-surface-warm)] text-[var(--tt-copper-text)]">
                  <GitBranch className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold text-[var(--tt-text)] tabular-nums">
                {formatInteger(events.length)}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-5 shadow-[var(--tt-shadow-card)]">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-[var(--tt-text-muted)]">
                  Hash-Chained Records
                </p>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#C4D6C8] bg-[#EAF2EC] text-[#183F35] dark:border-[#3D5D4C] dark:bg-[#1F382C] dark:text-[#BDD4C2]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold text-[var(--tt-sage-text)] tabular-nums">
                {formatInteger(hashChainedCount)}
              </p>
            </div>
          </div>

          {/* Live Mass-Balance Summary & Physical Garment Context */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <section className="rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-5 shadow-[var(--tt-shadow-card)] sm:p-6 lg:col-span-7">
              <div className="flex flex-col justify-between gap-2 border-b border-[var(--tt-border)] pb-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-base font-semibold text-[var(--tt-text)]">
                    Cumulative Event Mass Balance
                  </h2>
                  <p className="mt-0.5 text-xs text-[var(--tt-text-muted)]">
                    Aggregated directly from finalized and recorded process events
                  </p>
                </div>
                {events.length > 0 && (
                  <p className="font-mono text-xs text-[var(--tt-text-secondary)] tabular-nums">
                    {formatInteger(eventMassSummary.validCount)} valid ·{' '}
                    {formatInteger(eventMassSummary.flaggedCount)} flagged
                  </p>
                )}
              </div>

              {loading ? (
                <div className="mt-5 space-y-3">
                  <div className="h-4 w-full animate-pulse rounded bg-[var(--tt-surface-elevated)]" />
                  <div className="h-14 w-full animate-pulse rounded bg-[var(--tt-surface-elevated)]" />
                </div>
              ) : events.length === 0 ? (
                <p className="mt-5 text-sm text-[var(--tt-text-muted)]">
                  Record at least one production event below to inspect cumulative input, output,
                  and process loss figures.
                </p>
              ) : (
                <div className="mt-5 space-y-5">
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[var(--tt-text-secondary)]">
                        Output Yield vs. Recorded Process Loss
                      </span>
                      <span className="font-mono text-[var(--tt-text)] tabular-nums">
                        {eventMassSummary.yieldPct}% output · {eventMassSummary.lossPct}% loss
                      </span>
                    </div>
                    <div className="mt-2 flex h-3 w-full overflow-hidden rounded-md bg-[var(--tt-surface-elevated)]">
                      <div
                        className="h-full bg-[var(--tt-accent)]"
                        style={{ width: `${eventMassSummary.yieldPct}%` }}
                      />
                      <div
                        className="h-full bg-[var(--tt-copper)]"
                        style={{ width: `${eventMassSummary.lossPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 border-t border-[var(--tt-border)] pt-4 sm:grid-cols-3">
                    <div>
                      <p className="text-xs text-[var(--tt-text-muted)]">Total Input Mass</p>
                      <p className="mt-1 font-mono text-lg font-semibold text-[var(--tt-text)] tabular-nums">
                        {formatNumber(eventMassSummary.totalInput)} kg
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[var(--tt-text-muted)]">Total Output Mass</p>
                      <p className="mt-1 font-mono text-lg font-semibold text-[var(--tt-sage-text)] tabular-nums">
                        {formatNumber(eventMassSummary.totalOutput)} kg
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[var(--tt-text-muted)]">Recorded Loss Mass</p>
                      <p className="mt-1 font-mono text-lg font-semibold text-[var(--tt-copper-text)] tabular-nums">
                        {formatNumber(eventMassSummary.totalLoss)} kg
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </section>

            <figure className="relative overflow-hidden rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface-elevated)] shadow-[var(--tt-shadow-card)] lg:col-span-5">
              <div className="relative h-full min-h-[190px] w-full">
                <img
                  src={garmentEditorialImg}
                  alt="Folded organic cotton garment resting on stone beside fabric swatches and thread spools"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#102D27]/85 via-[#102D27]/25 to-transparent"
                />
                <figcaption className="absolute inset-x-0 bottom-0 p-5">
                  <p className="text-[11px] font-semibold tracking-wider text-[#DDA786] uppercase">
                    Physical Garment Provenance
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#F0F1E9]">
                    Each transformation step links input material lots to output garment lots using
                    SHA-256 chain hashes.
                  </p>
                </figcaption>
              </div>
            </figure>
          </div>

          {/* Record Event Form */}
          <section className="rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-6 shadow-[var(--tt-shadow-card)]">
            <div className="mb-5 flex items-center justify-between gap-3 border-b border-[var(--tt-border)] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--tt-border)] bg-[var(--tt-accent-soft)] text-[var(--tt-accent)]">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-[var(--tt-text)]">
                    Record Production Event
                  </h2>
                  <p className="text-xs text-[var(--tt-text-muted)]">
                    Link input and output lots to evaluate mass balance and extend the process event chain.
                  </p>
                </div>
              </div>
            </div>

            {lots.length < 2 ? (
              <div className="rounded-lg border border-[#E5C8B5] bg-[#FAF0E8] p-4 text-sm text-[#783E20] dark:border-[#5D4334] dark:bg-[#382921] dark:text-[#EBB896]">
                <p className="font-semibold">A second production lot is required.</p>
                <p className="mt-1 leading-relaxed">
                  Event recording requires at least one input lot and a different output lot. This
                  brand currently has {lots.length} registered lot. Register another lot under
                  Production Lots to enable event recording.
                </p>
              </div>
            ) : facilities.length === 0 ? (
              <div className="rounded-lg border border-[#E5C8B5] bg-[#FAF0E8] p-4 text-sm text-[#783E20] dark:border-[#5D4334] dark:bg-[#382921] dark:text-[#EBB896]">
                No facilities are available. Register an active facility before recording an event.
              </div>
            ) : (
              <form onSubmit={handleCreateEvent} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label
                      htmlFor="trace-process-type"
                      className="mb-1 block text-xs font-medium text-[var(--tt-text-secondary)]"
                    >
                      Process Type *
                    </label>
                    <select
                      id="trace-process-type"
                      value={processTypeCode}
                      onChange={(e) => setProcessTypeCode(e.target.value)}
                      className="block w-full rounded-lg border border-[var(--tt-input-border)] bg-[var(--tt-input-bg)] px-3 py-2 text-sm text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/20"
                    >
                      {PROCESS_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {formatEnumLabel(type)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="trace-facility"
                      className="mb-1 block text-xs font-medium text-[var(--tt-text-secondary)]"
                    >
                      Facility *
                    </label>
                    <select
                      id="trace-facility"
                      value={facilityId}
                      onChange={(e) => setFacilityId(e.target.value)}
                      className="block w-full rounded-lg border border-[var(--tt-input-border)] bg-[var(--tt-input-bg)] px-3 py-2 text-sm text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/20"
                      required
                    >
                      {facilities.map((facility) => (
                        <option key={facility.id} value={facility.id}>
                          {facility.facilityName} ({facility.facilityCode})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="trace-occurred-at"
                      className="mb-1 block text-xs font-medium text-[var(--tt-text-secondary)]"
                    >
                      Event Date &amp; Time *
                    </label>
                    <input
                      id="trace-occurred-at"
                      type="datetime-local"
                      value={occurredAt}
                      onChange={(e) => setOccurredAt(e.target.value)}
                      required
                      className="block w-full rounded-lg border border-[var(--tt-input-border)] bg-[var(--tt-input-bg)] px-3 py-2 text-sm text-[var(--tt-text)] tabular-nums focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="trace-input-lot"
                      className="mb-1 block text-xs font-medium text-[var(--tt-text-secondary)]"
                    >
                      Input Lot *
                    </label>
                    <select
                      id="trace-input-lot"
                      value={inputLotId}
                      onChange={(e) => setInputLotId(e.target.value)}
                      required
                      className="block w-full rounded-lg border border-[var(--tt-input-border)] bg-[var(--tt-input-bg)] px-3 py-2 text-sm text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/20"
                    >
                      <option value="">Select input lot</option>
                      {lots
                        .filter((lot) => lot.id !== outputLotId)
                        .map((lot) => (
                          <option key={lot.id} value={lot.id}>
                            {lot.lotCode} — {lot.materialType}
                          </option>
                        ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="trace-input-mass"
                      className="mb-1 block text-xs font-medium text-[var(--tt-text-secondary)]"
                    >
                      Input Mass (kg) *
                    </label>
                    <input
                      id="trace-input-mass"
                      type="number"
                      min="0.0001"
                      step="0.0001"
                      value={inputMass}
                      onChange={(e) => setInputMass(e.target.value)}
                      placeholder="e.g., 150.00"
                      required
                      className="block w-full rounded-lg border border-[var(--tt-input-border)] bg-[var(--tt-input-bg)] px-3 py-2 font-mono text-sm text-[var(--tt-text)] tabular-nums placeholder:text-[var(--tt-text-muted)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="trace-output-lot"
                      className="mb-1 block text-xs font-medium text-[var(--tt-text-secondary)]"
                    >
                      Output Lot *
                    </label>
                    <select
                      id="trace-output-lot"
                      value={outputLotId}
                      onChange={(e) => setOutputLotId(e.target.value)}
                      required
                      className="block w-full rounded-lg border border-[var(--tt-input-border)] bg-[var(--tt-input-bg)] px-3 py-2 text-sm text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/20"
                    >
                      <option value="">Select output lot</option>
                      {lots
                        .filter((lot) => lot.id !== inputLotId)
                        .map((lot) => (
                          <option key={lot.id} value={lot.id}>
                            {lot.lotCode} — {lot.materialType}
                          </option>
                        ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="trace-output-mass"
                      className="mb-1 block text-xs font-medium text-[var(--tt-text-secondary)]"
                    >
                      Output Mass (kg) *
                    </label>
                    <input
                      id="trace-output-mass"
                      type="number"
                      min="0.0001"
                      step="0.0001"
                      value={outputMass}
                      onChange={(e) => setOutputMass(e.target.value)}
                      placeholder="e.g., 140.00"
                      required
                      className="block w-full rounded-lg border border-[var(--tt-input-border)] bg-[var(--tt-input-bg)] px-3 py-2 font-mono text-sm text-[var(--tt-text)] tabular-nums placeholder:text-[var(--tt-text-muted)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="trace-loss-mass"
                      className="mb-1 block text-xs font-medium text-[var(--tt-text-secondary)]"
                    >
                      Recorded Loss (kg) *
                    </label>
                    <input
                      id="trace-loss-mass"
                      type="number"
                      min="0"
                      step="0.0001"
                      value={lossMass}
                      onChange={(e) => setLossMass(e.target.value)}
                      required
                      className="block w-full rounded-lg border border-[var(--tt-input-border)] bg-[var(--tt-input-bg)] px-3 py-2 font-mono text-sm text-[var(--tt-text)] tabular-nums focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/20"
                    />
                  </div>
                </div>

                {inputLot && outputLot && (
                  <p className="rounded-lg border border-[var(--tt-border)] bg-[var(--tt-surface-warm)] px-3.5 py-2 text-xs text-[var(--tt-text-secondary)]">
                    Input:{' '}
                    <span className="font-mono font-semibold text-[var(--tt-text)]">
                      {inputLot.lotCode}
                    </span>
                    <span className="mx-1.5 text-[var(--tt-border-strong)]" aria-hidden="true">
                      ·
                    </span>
                    Output:{' '}
                    <span className="font-mono font-semibold text-[var(--tt-text)]">
                      {outputLot.lotCode}
                    </span>
                    . Mass-balance reconciliation and sequence hashing are calculated upon submission.
                  </p>
                )}

                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={!canRecord || submitting}
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[var(--tt-accent)] px-4 py-2.5 text-sm font-semibold text-[var(--tt-accent-fg)] transition-colors hover:bg-[var(--tt-accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tt-ring)] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    {submitting ? 'Recording Event…' : 'Record Event'}
                  </button>
                </div>
              </form>
            )}
          </section>

          {/* Supply-Chain Event Timeline */}
          <section className="overflow-hidden rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] shadow-[var(--tt-shadow-card)]">
            <div className="flex flex-col justify-between gap-2 border-b border-[var(--tt-border)] bg-[var(--tt-surface-warm)] px-6 py-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--tt-text)]">
                  <GitBranch className="h-4 w-4 text-[var(--tt-accent)]" aria-hidden="true" />
                  Production Event History
                </h2>
                <p className="mt-0.5 text-xs text-[var(--tt-text-muted)]">
                  Chronological hash-chained process events recorded for this brand.
                </p>
              </div>
              {events.length > 0 && (
                <span className="font-mono text-xs text-[var(--tt-text-muted)] tabular-nums">
                  {formatInteger(events.length)} event{events.length === 1 ? '' : 's'}
                </span>
              )}
            </div>

            {loading ? (
              <div className="space-y-4 p-6">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="space-y-3 rounded-xl border border-[var(--tt-border)] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="h-5 w-48 animate-pulse rounded bg-[var(--tt-surface-elevated)]" />
                      <div className="h-5 w-28 animate-pulse rounded bg-[var(--tt-surface-elevated)]" />
                    </div>
                    <div className="h-12 animate-pulse rounded bg-[var(--tt-surface-elevated)]" />
                  </div>
                ))}
              </div>
            ) : events.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={GitBranch}
                  title="No production events recorded"
                  description="Recorded production events will appear here with their sequence numbers, mass-balance status, and cryptographic hashes."
                />
              </div>
            ) : (
              <div className="divide-y divide-[var(--tt-border)]">
                {events.map((event) => {
                  const eventFacility = facilitiesMap.get(event.facilityId);
                  return (
                    <article
                      key={event.id}
                      className="p-6 transition-colors hover:bg-[var(--tt-surface-warm)]"
                    >
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                        <div className="flex items-start gap-3">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--tt-border)] bg-[var(--tt-surface-elevated)] font-mono text-xs font-semibold text-[var(--tt-accent)] tabular-nums">
                            #{event.chainSequence}
                          </div>
                          <div>
                            <h3 className="text-base font-semibold text-[var(--tt-text)]">
                              {formatEnumLabel(event.processTypeCode)}
                            </h3>
                            <p className="mt-1 text-xs text-[var(--tt-text-muted)]">
                              <span className="tabular-nums">
                                {formatDateTime(event.occurredAt)}
                              </span>
                              <span
                                className="mx-1.5 text-[var(--tt-border-strong)]"
                                aria-hidden="true"
                              >
                                ·
                              </span>
                              <span>
                                {eventFacility
                                  ? `${eventFacility.facilityName} (${eventFacility.facilityCode})`
                                  : event.facilityId}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <StatusIndicator status={event.massBalanceStatus} />
                          <StatusIndicator
                            status={event.finalized ? 'FINALIZED' : 'NOT_FINALIZED'}
                          />
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-1 gap-4 border-y border-[var(--tt-border)] py-3.5 text-sm sm:grid-cols-3">
                        <div>
                          <p className="text-xs text-[var(--tt-text-muted)]">Input Mass</p>
                          <p className="mt-1 font-mono font-semibold text-[var(--tt-text)] tabular-nums">
                            {formatNumber(event.totalInputMassKg)} kg
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-[var(--tt-text-muted)]">Output Mass</p>
                          <p className="mt-1 font-mono font-semibold text-[var(--tt-text)] tabular-nums">
                            {formatNumber(event.totalOutputMassKg)} kg
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-[var(--tt-text-muted)]">Recorded Loss</p>
                          <p className="mt-1 font-mono font-semibold text-[var(--tt-copper-text)] tabular-nums">
                            {formatNumber(event.recordedLossMassKg)} kg
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 rounded-lg border border-[var(--tt-border)] bg-[var(--tt-surface-warm)] p-3.5">
                        <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
                          <p className="text-[11px] font-semibold tracking-wide text-[var(--tt-text-muted)] uppercase">
                            SHA-256 Event Hash
                          </p>
                          <p className="font-mono text-[11px] text-[var(--tt-text-muted)]">
                            Event ID: {event.id}
                          </p>
                        </div>
                        <p className="mt-1.5 break-all font-mono text-xs text-[var(--tt-text-secondary)]">
                          {event.eventHash || 'Not available'}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}