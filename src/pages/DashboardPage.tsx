import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Boxes,
  Building2,
  CheckCircle2,
  Clock,
  Factory,
  GitBranch,
  Handshake,
  RefreshCw,
} from 'lucide-react';
import { organizationsApi } from '../api/organizations';
import { facilitiesApi } from '../api/facilities';
import { productionLinesApi } from '../api/productionLines';
import { supplierRelationshipsApi } from '../api/supplierRelationships';
import { lotsApi } from '../api/lots';
import { useAuth } from '../context/AuthContext';
import { PageHeader } from '../components/PageHeader';
import { StatusIndicator } from '../components/StatusIndicator';
import { SupplyChainBridgeVisual } from '../components/SupplyChainBridgeVisual';
import { DEMO_DEFAULTS } from '../utils/demoDefaults';
import { formatDateTime, formatEnumLabel, formatInteger, formatNumber } from '../utils/formatters';
import type { Organization, ProductionLot } from '../types/api';
import heroLoomImg from '../assets/images/textile_hero_loom_1797319899896.jpg';

interface MetricState<T> {
  status: 'loading' | 'ready' | 'unavailable';
  data: T;
  errorMessage?: string;
}

const MODULE_STATUS_LIST = [
  { name: 'Organizations', to: '/organizations', implemented: true },
  { name: 'Facilities', to: '/facilities', implemented: true },
  { name: 'Production Lines', to: '/production-lines', implemented: true },
  { name: 'Supplier Relationships', to: '/supplier-relationships', implemented: true },
  { name: 'Production Lots', to: '/production-lots', implemented: true },
  { name: 'Traceability', to: '/traceability', implemented: true },
  { name: 'Evidence & Certificates', to: '/evidence-certificates', implemented: false },
  { name: 'Environmental Footprint', to: '/environmental-footprint', implemented: false },
  { name: 'Digital Product Passports', to: '/digital-product-passports', implemented: false },
  { name: 'Factory Imports', to: '/factory-imports', implemented: false },
] as const;

export function DashboardPage() {
  const { username } = useAuth();

  const [orgsMetric, setOrgsMetric] = useState<MetricState<Organization[]>>({
    status: 'loading',
    data: [],
  });
  const [facilitiesCount, setFacilitiesCount] = useState<MetricState<number>>({
    status: 'loading',
    data: 0,
  });
  const [linesCount, setLinesCount] = useState<MetricState<number>>({
    status: 'loading',
    data: 0,
  });
  const [linksCount, setLinksCount] = useState<MetricState<number>>({
    status: 'loading',
    data: 0,
  });
  const [lotsMetric, setLotsMetric] = useState<MetricState<ProductionLot[]>>({
    status: 'loading',
    data: [],
  });

  const loadDashboard = useCallback(async (signal?: AbortSignal) => {
    setOrgsMetric({ status: 'loading', data: [] });
    setFacilitiesCount({ status: 'loading', data: 0 });
    setLinesCount({ status: 'loading', data: 0 });
    setLinksCount({ status: 'loading', data: 0 });
    setLotsMetric({ status: 'loading', data: [] });

    // 1. Fetch Organizations & Brand-Supplier Links in parallel
    const [orgsRes, linksRes] = await Promise.allSettled([
      organizationsApi.list({}, signal),
      supplierRelationshipsApi.list({}, signal),
    ]);

    if (signal?.aborted) return;

    if (linksRes.status === 'fulfilled') {
      setLinksCount({ status: 'ready', data: linksRes.value.length });
    } else {
      setLinksCount({
        status: 'unavailable',
        data: 0,
        errorMessage:
          linksRes.reason instanceof Error ? linksRes.reason.message : 'Endpoint unavailable',
      });
    }

    let loadedOrgs: Organization[] = [];
    if (orgsRes.status === 'fulfilled') {
      loadedOrgs = orgsRes.value;
      setOrgsMetric({ status: 'ready', data: loadedOrgs });
    } else {
      setOrgsMetric({
        status: 'unavailable',
        data: [],
        errorMessage:
          orgsRes.reason instanceof Error ? orgsRes.reason.message : 'Endpoint unavailable',
      });
      setFacilitiesCount({
        status: 'unavailable',
        data: 0,
        errorMessage: 'Requires organizations data',
      });
      setLinesCount({
        status: 'unavailable',
        data: 0,
        errorMessage: 'Requires facilities data',
      });
    }

    // 2. Fetch Facilities & Production Lots
    const brandIds = Array.from(
      new Set([
        ...loadedOrgs
          .filter((o) => o.orgType.toUpperCase() === 'BRAND')
          .map((o) => o.id),
        ...(loadedOrgs.length === 0 ? [DEMO_DEFAULTS.brandId] : []),
      ])
    );

    const lotPromises = brandIds.map((bId) => lotsApi.listByBrand(bId, signal));

    const [facilityResults, lotResults] = await Promise.all([
      loadedOrgs.length > 0
        ? Promise.allSettled(
            loadedOrgs.map((org) => facilitiesApi.listByOrganization(org.id, {}, signal))
          )
        : Promise.resolve([]),
      Promise.allSettled(lotPromises),
    ]);

    if (signal?.aborted) return;

    // Aggregate Production Lots
    const allLots: ProductionLot[] = [];
    let lotSuccessCount = 0;
    let firstLotError: string | undefined;

    lotResults.forEach((res) => {
      if (res.status === 'fulfilled') {
        lotSuccessCount += 1;
        allLots.push(...res.value);
      } else if (!firstLotError) {
        firstLotError =
          res.reason instanceof Error ? res.reason.message : 'Unable to fetch production lots';
      }
    });

    if (brandIds.length === 0) {
      setLotsMetric({ status: 'ready', data: [] });
    } else if (lotSuccessCount > 0) {
      setLotsMetric({ status: 'ready', data: allLots });
    } else {
      setLotsMetric({
        status: 'unavailable',
        data: [],
        errorMessage: firstLotError || 'Lots endpoint unavailable',
      });
    }

    // Aggregate Facilities and fetch Production Lines
    if (orgsRes.status === 'fulfilled') {
      if (loadedOrgs.length === 0) {
        setFacilitiesCount({ status: 'ready', data: 0 });
        setLinesCount({ status: 'ready', data: 0 });
        return;
      }

      const discoveredFacilities = [];
      let facSuccessCount = 0;
      let firstFacError: string | undefined;

      for (const res of facilityResults) {
        if (res.status === 'fulfilled') {
          facSuccessCount += 1;
          discoveredFacilities.push(...res.value);
        } else if (!firstFacError) {
          firstFacError =
            res.reason instanceof Error ? res.reason.message : 'Unable to fetch facilities';
        }
      }

      if (facSuccessCount > 0) {
        setFacilitiesCount({ status: 'ready', data: discoveredFacilities.length });

        if (discoveredFacilities.length === 0) {
          setLinesCount({ status: 'ready', data: 0 });
        } else {
          const lineResults = await Promise.allSettled(
            discoveredFacilities.map((fac) => productionLinesApi.listByFacility(fac.id, {}, signal))
          );

          if (signal?.aborted) return;

          let totalLines = 0;
          let lineSuccessCount = 0;
          let firstLineError: string | undefined;

          lineResults.forEach((res) => {
            if (res.status === 'fulfilled') {
              lineSuccessCount += 1;
              totalLines += res.value.length;
            } else if (!firstLineError) {
              firstLineError =
                res.reason instanceof Error
                  ? res.reason.message
                  : 'Unable to fetch production lines';
            }
          });

          if (lineSuccessCount > 0) {
            setLinesCount({ status: 'ready', data: totalLines });
          } else {
            setLinesCount({
              status: 'unavailable',
              data: 0,
              errorMessage: firstLineError || 'Production lines endpoint unavailable',
            });
          }
        }
      } else {
        setFacilitiesCount({
          status: 'unavailable',
          data: 0,
          errorMessage: firstFacError || 'Facilities endpoint unavailable',
        });
        setLinesCount({
          status: 'unavailable',
          data: 0,
          errorMessage: 'Requires facilities data',
        });
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadDashboard(controller.signal);
    return () => controller.abort();
  }, [loadDashboard]);

  const recentOrgs = useMemo(
    () =>
      [...orgsMetric.data]
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        .slice(0, 5),
    [orgsMetric.data]
  );

  const recentLots = useMemo(
    () =>
      [...lotsMetric.data]
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        .slice(0, 5),
    [lotsMetric.data]
  );

  // Real data visualization computations from live Production Lots
  const lotAnalytics = useMemo(() => {
    const lots = lotsMetric.data;
    const totalInitialMass = lots.reduce((acc, lot) => acc + (Number(lot.initialMassKg) || 0), 0);
    const totalRemainingMass = lots.reduce(
      (acc, lot) => acc + (Number(lot.remainingMassKg) || 0),
      0
    );
    const totalAllocatedMass = Math.max(0, totalInitialMass - totalRemainingMass);
    const remainingPct =
      totalInitialMass > 0
        ? Math.min(100, Math.round((totalRemainingMass / totalInitialMass) * 100))
        : 0;

    const kindMap = new Map<string, number>();
    lots.forEach((lot) => {
      const kind = (lot.lotKind || 'OTHER').toUpperCase();
      kindMap.set(kind, (kindMap.get(kind) ?? 0) + 1);
    });

    const kindOrder = ['MATERIAL', 'INTERMEDIATE', 'GARMENT'];
    const kindBreakdown = Array.from(kindMap.entries())
      .sort((a, b) => {
        const ai = kindOrder.indexOf(a[0]);
        const bi = kindOrder.indexOf(b[0]);
        if (ai !== -1 && bi !== -1) return ai - bi;
        if (ai !== -1) return -1;
        if (bi !== -1) return 1;
        return b[1] - a[1];
      })
      .map(([kind, count]) => ({
        kind,
        count,
        pct: lots.length > 0 ? Math.round((count / lots.length) * 100) : 0,
      }));

    return {
      totalInitialMass,
      totalRemainingMass,
      totalAllocatedMass,
      remainingPct,
      kindBreakdown,
    };
  }, [lotsMetric.data]);

  // Real data visualization computations from live Organizations
  const orgAnalytics = useMemo(() => {
    const orgs = orgsMetric.data;
    const activeCount = orgs.filter((o) => o.status.toUpperCase() === 'ACTIVE').length;
    const typeMap = new Map<string, number>();
    orgs.forEach((org) => {
      const t = (org.orgType || 'OTHER').toUpperCase();
      typeMap.set(t, (typeMap.get(t) ?? 0) + 1);
    });
    const types = Array.from(typeMap.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([orgType, count]) => ({
        orgType,
        count,
        pct: orgs.length > 0 ? Math.round((count / orgs.length) * 100) : 0,
      }));

    return {
      total: orgs.length,
      activeCount,
      types,
    };
  }, [orgsMetric.data]);

  const activeModulesCount = MODULE_STATUS_LIST.filter((m) => m.implemented).length;
  const plannedModulesCount = MODULE_STATUS_LIST.length - activeModulesCount;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${username ?? 'Auditor'}`}
        description="Operational overview of registered supply-chain parties, facilities, production lots, and traceability events."
        breadcrumbs={[{ label: 'Dashboard' }]}
        actions={
          <button
            type="button"
            onClick={() => loadDashboard()}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-3.5 py-2 text-sm font-medium text-[var(--tt-text-secondary)] shadow-[var(--tt-shadow-card)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
          >
            <RefreshCw className="h-4 w-4 text-[var(--tt-text-muted)]" aria-hidden="true" />
            Refresh Data
          </button>
        }
      />

      {/* Editorial Welcome Banner + Atelier Context */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="tt-weave-pattern flex flex-col justify-between rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-6 shadow-[var(--tt-shadow-card)] lg:col-span-7">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[var(--tt-copper-text)] uppercase">
              Garment Provenance &amp; Registry Workspace
            </p>
            <h2 className="mt-2 font-display text-xl font-bold tracking-tight text-[var(--tt-text)] sm:text-2xl">
              Connecting physical fiber &amp; garment production to verifiable digital records.
            </h2>
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[var(--tt-text-secondary)]">
              Inspect registered supply-chain parties, track lot mass and piece balances, and record
              hash-chained transformation events across facilities while keeping commercial terms
              confidential.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--tt-border)] pt-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to="/traceability"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--tt-accent)] px-4 py-2 text-xs font-semibold text-[var(--tt-accent-fg)] transition-colors hover:bg-[var(--tt-accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tt-ring)]"
              >
                <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
                Open Traceability Ledger
              </Link>
              <Link
                to="/production-lots"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-3.5 py-2 text-xs font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
              >
                <Boxes className="h-3.5 w-3.5" aria-hidden="true" />
                Inspect Production Lots
              </Link>
            </div>
            <p className="font-mono text-xs text-[var(--tt-text-muted)] tabular-nums">
              {activeModulesCount} active · {plannedModulesCount} planned
            </p>
          </div>
        </div>

        <figure className="relative overflow-hidden rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface-elevated)] shadow-[var(--tt-shadow-card)] lg:col-span-5">
          <div className="relative h-full min-h-[210px] w-full">
            <img
              src={heroLoomImg}
              alt="Sustainable textile atelier with organic cotton yarn cones and woven linen bolts"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#102D27]/85 via-[#102D27]/25 to-transparent"
            />
            <figcaption className="absolute inset-x-0 bottom-0 p-5">
              <p className="text-[11px] font-semibold tracking-wider text-[#DDA786] uppercase">
                Atelier Operations
              </p>
              <p className="mt-1 text-sm font-medium leading-snug text-[#F7F5EF]">
                From yarn cones and woven bolts to serialized garment lots and process provenance.
              </p>
            </figcaption>
          </div>
        </figure>
      </section>

      {/* 5 Live Summary Cards */}
      <section aria-label="Live Registry Totals">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <SummaryCard
            title="Organizations"
            to="/organizations"
            icon={Building2}
            status={orgsMetric.status}
            value={orgsMetric.data.length}
            errorMessage={orgsMetric.errorMessage}
          />
          <SummaryCard
            title="Facilities"
            to="/facilities"
            icon={Factory}
            status={facilitiesCount.status}
            value={facilitiesCount.data}
            errorMessage={facilitiesCount.errorMessage}
          />
          <SummaryCard
            title="Production Lines"
            to="/production-lines"
            icon={Activity}
            status={linesCount.status}
            value={linesCount.data}
            errorMessage={linesCount.errorMessage}
          />
          <SummaryCard
            title="Supplier Links"
            to="/supplier-relationships"
            icon={Handshake}
            status={linksCount.status}
            value={linksCount.data}
            errorMessage={linksCount.errorMessage}
          />
          <SummaryCard
            title="Production Lots"
            to="/production-lots"
            icon={Boxes}
            status={lotsMetric.status}
            value={lotsMetric.data.length}
            errorMessage={lotsMetric.errorMessage}
            highlight
          />
        </div>
      </section>

      {/* Physical-to-Digital Bridge Visual */}
      <SupplyChainBridgeVisual variant="overview" />

      {/* Real Data Visualizations (derived strictly from live API responses) */}
      <section aria-label="Registry Data Visualizations" className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Lot Allocation & Mass Accounting */}
        <div className="rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-5 shadow-[var(--tt-shadow-card)] sm:p-6 lg:col-span-7">
          <div className="flex flex-col justify-between gap-2 border-b border-[var(--tt-border)] pb-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-semibold text-[var(--tt-text)]">
                Lot Allocation &amp; Mass Accounting
              </h2>
              <p className="mt-0.5 text-xs text-[var(--tt-text-muted)]">
                Aggregated from active production lot records
              </p>
            </div>
            {lotsMetric.status === 'ready' && lotsMetric.data.length > 0 && (
              <Link
                to="/production-lots"
                className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-[var(--tt-accent)] hover:underline"
              >
                View lot ledger
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>

          {lotsMetric.status === 'loading' ? (
            <div className="mt-5 space-y-3">
              <div className="h-5 w-48 animate-pulse rounded bg-[var(--tt-surface-elevated)]" />
              <div className="h-4 w-full animate-pulse rounded bg-[var(--tt-surface-elevated)]" />
              <div className="h-16 w-full animate-pulse rounded bg-[var(--tt-surface-elevated)]" />
            </div>
          ) : lotsMetric.status === 'unavailable' ? (
            <div className="mt-5 flex items-center gap-2.5 text-sm text-[#8B2D29] dark:text-[#EEA8A4]">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Unavailable: {lotsMetric.errorMessage}</span>
            </div>
          ) : lotsMetric.data.length === 0 ? (
            <p className="mt-5 text-sm text-[var(--tt-text-muted)]">
              No production lots available yet to compute mass accounting.
            </p>
          ) : (
            <div className="mt-5 space-y-5">
              {/* Mass Balance Bar */}
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                  <span className="font-medium text-[var(--tt-text-secondary)]">
                    Remaining vs. Allocated Mass
                  </span>
                  <span className="font-mono text-[var(--tt-text)] tabular-nums">
                    {formatNumber(lotAnalytics.totalRemainingMass)} kg remaining of{' '}
                    {formatNumber(lotAnalytics.totalInitialMass)} kg ({lotAnalytics.remainingPct}%)
                  </span>
                </div>
                <div className="mt-2 h-3 w-full overflow-hidden rounded-md bg-[var(--tt-surface-elevated)]">
                  <div
                    className="h-full rounded-md bg-[var(--tt-accent)] transition-all"
                    style={{ width: `${lotAnalytics.remainingPct}%` }}
                  />
                </div>
                <div className="mt-2 flex flex-wrap gap-4 text-xs text-[var(--tt-text-muted)]">
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <span className="h-2 w-2 rounded-xs bg-[var(--tt-accent)]" aria-hidden="true" />
                    Remaining: {formatNumber(lotAnalytics.totalRemainingMass)} kg
                  </span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <span
                      className="h-2 w-2 rounded-xs bg-[var(--tt-border-strong)]"
                      aria-hidden="true"
                    />
                    Consumed / Allocated: {formatNumber(lotAnalytics.totalAllocatedMass)} kg
                  </span>
                </div>
              </div>

              {/* Breakdown by Lot Kind */}
              <div className="border-t border-[var(--tt-border)] pt-4">
                <p className="text-xs font-medium text-[var(--tt-text-secondary)]">
                  Lot Distribution by Stage Kind
                </p>
                <div className="mt-3 space-y-2.5">
                  {lotAnalytics.kindBreakdown.map((item, idx) => {
                    const barColor =
                      idx === 0
                        ? 'bg-[#183F35] dark:bg-[#A8B9A2]'
                        : idx === 1
                          ? 'bg-[#B87550] dark:bg-[#C68C68]'
                          : 'bg-[#6F8777] dark:bg-[#7A9482]';
                    return (
                      <div key={item.kind} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-[var(--tt-text)]">
                            {formatEnumLabel(item.kind)}
                          </span>
                          <span className="font-mono text-[var(--tt-text-secondary)] tabular-nums">
                            {formatInteger(item.count)} ({item.pct}%)
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-sm bg-[var(--tt-surface-elevated)]">
                          <div
                            className={`h-full rounded-sm ${barColor}`}
                            style={{ width: `${item.pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Organization Registry Composition */}
        <div className="rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-5 shadow-[var(--tt-shadow-card)] sm:p-6 lg:col-span-5">
          <div className="flex flex-col justify-between gap-2 border-b border-[var(--tt-border)] pb-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-semibold text-[var(--tt-text)]">
                Organization Composition
              </h2>
              <p className="mt-0.5 text-xs text-[var(--tt-text-muted)]">
                Breakdown by organization type and active status
              </p>
            </div>
            {orgsMetric.status === 'ready' && orgsMetric.data.length > 0 && (
              <Link
                to="/organizations"
                className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-[var(--tt-accent)] hover:underline"
              >
                Directory
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>

          {orgsMetric.status === 'loading' ? (
            <div className="mt-5 space-y-3">
              <div className="h-20 w-full animate-pulse rounded bg-[var(--tt-surface-elevated)]" />
              <div className="h-14 w-full animate-pulse rounded bg-[var(--tt-surface-elevated)]" />
            </div>
          ) : orgsMetric.status === 'unavailable' ? (
            <div className="mt-5 flex items-center gap-2.5 text-sm text-[#8B2D29] dark:text-[#EEA8A4]">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Unavailable: {orgsMetric.errorMessage}</span>
            </div>
          ) : orgAnalytics.total === 0 ? (
            <p className="mt-5 text-sm text-[var(--tt-text-muted)]">
              No organizations registered yet.
            </p>
          ) : (
            <div className="mt-5 space-y-5">
              {/* SVG Active Share Ring + Summary */}
              <div className="flex items-center gap-4">
                <OrgShareRing
                  active={orgAnalytics.activeCount}
                  total={orgAnalytics.total}
                />
                <div className="min-w-0">
                  <p className="font-mono text-2xl font-semibold text-[var(--tt-text)] tabular-nums">
                    {formatInteger(orgAnalytics.activeCount)} / {formatInteger(orgAnalytics.total)}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--tt-text-secondary)]">
                    Active organizations in supply-chain directory
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 border-t border-[var(--tt-border)] pt-4">
                {orgAnalytics.types.map((item, idx) => (
                  <div key={item.orgType} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[var(--tt-text)]">
                        {formatEnumLabel(item.orgType)}
                      </span>
                      <span className="font-mono text-[var(--tt-text-secondary)] tabular-nums">
                        {formatInteger(item.count)} ({item.pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-sm bg-[var(--tt-surface-elevated)]">
                      <div
                        className={`h-full rounded-sm ${
                          idx % 2 === 0
                            ? 'bg-[#183F35] dark:bg-[#A8B9A2]'
                            : 'bg-[#B87550] dark:bg-[#C68C68]'
                        }`}
                        style={{ width: `${item.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Quick Navigation */}
      <section className="rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-5 shadow-[var(--tt-shadow-card)]">
        <h2 className="text-sm font-semibold text-[var(--tt-text)]">Quick Navigation</h2>
        <div className="mt-3 flex flex-wrap gap-2.5">
          <Link
            to="/organizations"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--tt-accent)] px-3.5 py-2 text-xs font-semibold text-[var(--tt-accent-fg)] transition-colors hover:bg-[var(--tt-accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tt-ring)]"
          >
            <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
            Manage Organizations
          </Link>
          <Link
            to="/facilities"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-3.5 py-2 text-xs font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
          >
            <Factory className="h-3.5 w-3.5" aria-hidden="true" />
            Manage Facilities
          </Link>
          <Link
            to="/production-lines"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-3.5 py-2 text-xs font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
          >
            <Activity className="h-3.5 w-3.5" aria-hidden="true" />
            Production Lines
          </Link>
          <Link
            to="/supplier-relationships"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-3.5 py-2 text-xs font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
          >
            <Handshake className="h-3.5 w-3.5" aria-hidden="true" />
            Supplier Relationships
          </Link>
          <Link
            to="/production-lots"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-3.5 py-2 text-xs font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
          >
            <Boxes className="h-3.5 w-3.5" aria-hidden="true" />
            Production Lots
          </Link>
          <Link
            to="/traceability"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-3.5 py-2 text-xs font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
          >
            <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
            Traceability
          </Link>
        </div>
      </section>

      {/* Recent Real Records */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Organizations */}
        <section className="overflow-hidden rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] shadow-[var(--tt-shadow-card)]">
          <div className="flex items-center justify-between border-b border-[var(--tt-border)] bg-[var(--tt-surface-warm)] px-5 py-3.5">
            <h2 className="text-sm font-semibold text-[var(--tt-text)]">Recent Organizations</h2>
            <Link
              to="/organizations"
              className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-[var(--tt-accent)] transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          {orgsMetric.status === 'loading' ? (
            <div className="space-y-3 p-5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-5 animate-pulse rounded bg-[var(--tt-surface-elevated)]"
                />
              ))}
            </div>
          ) : orgsMetric.status === 'unavailable' ? (
            <div className="flex items-center gap-2.5 p-5 text-sm text-[#8B2D29] dark:text-[#EEA8A4]">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Unavailable: {orgsMetric.errorMessage}</span>
            </div>
          ) : recentOrgs.length === 0 ? (
            <p className="p-5 text-sm text-[var(--tt-text-muted)]">
              No organizations registered yet.
            </p>
          ) : (
            <div className="divide-y divide-[var(--tt-border)]">
              {recentOrgs.map((org) => (
                <div
                  key={org.id}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm transition-colors hover:bg-[var(--tt-surface-warm)]"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[var(--tt-text)]">{org.displayName}</p>
                    <p className="mt-0.5 truncate text-xs text-[var(--tt-text-muted)]">
                      <span className="font-mono text-[var(--tt-text-secondary)]">
                        {org.orgCode}
                      </span>
                      <span className="mx-1.5 text-[var(--tt-border-strong)]" aria-hidden="true">
                        ·
                      </span>
                      <span>{formatEnumLabel(org.orgType)}</span>
                      <span className="mx-1.5 text-[var(--tt-border-strong)]" aria-hidden="true">
                        ·
                      </span>
                      <span>{org.countryCode}</span>
                    </p>
                  </div>
                  <StatusIndicator status={org.status} />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Production Lots */}
        <section className="overflow-hidden rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] shadow-[var(--tt-shadow-card)]">
          <div className="flex items-center justify-between border-b border-[var(--tt-border)] bg-[var(--tt-surface-warm)] px-5 py-3.5">
            <h2 className="text-sm font-semibold text-[var(--tt-text)]">Recent Production Lots</h2>
            <Link
              to="/production-lots"
              className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-[var(--tt-accent)] transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          {lotsMetric.status === 'loading' ? (
            <div className="space-y-3 p-5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-5 animate-pulse rounded bg-[var(--tt-surface-elevated)]"
                />
              ))}
            </div>
          ) : lotsMetric.status === 'unavailable' ? (
            <div className="flex items-center gap-2.5 p-5 text-sm text-[#8B2D29] dark:text-[#EEA8A4]">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Unavailable: {lotsMetric.errorMessage}</span>
            </div>
          ) : recentLots.length === 0 ? (
            <p className="p-5 text-sm text-[var(--tt-text-muted)]">
              No production lots recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-[var(--tt-border)]">
              {recentLots.map((lot) => (
                <Link
                  key={lot.id}
                  to={`/production-lots/${encodeURIComponent(lot.id)}?brandId=${encodeURIComponent(lot.brandId)}`}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm transition-colors hover:bg-[var(--tt-surface-warm)] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[var(--tt-ring)]"
                >
                  <div className="min-w-0">
                    <p className="truncate font-mono text-xs font-semibold text-[var(--tt-accent)]">
                      {lot.lotCode}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-[var(--tt-text-muted)]">
                      <span>{lot.materialType}</span>
                      <span className="mx-1.5 text-[var(--tt-border-strong)]" aria-hidden="true">
                        ·
                      </span>
                      <span className="tabular-nums">
                        {lot.allocationMethod === 'PIECE_COUNT'
                          ? `${formatInteger(lot.remainingPieceCount)} pcs remaining`
                          : `${formatNumber(lot.remainingMassKg)} kg remaining`}
                      </span>
                      <span className="mx-1.5 text-[var(--tt-border-strong)]" aria-hidden="true">
                        ·
                      </span>
                      <span className="tabular-nums">{formatDateTime(lot.updatedAt)}</span>
                    </p>
                  </div>
                  <StatusIndicator status={lot.status} />
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Module Implementation Overview */}
      <section className="rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-5 shadow-[var(--tt-shadow-card)]">
        <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
          <h2 className="text-sm font-semibold text-[var(--tt-text)]">Platform Module Status</h2>
          <p className="text-xs text-[var(--tt-text-muted)]">
            Operational availability across active registry modules and planned capabilities
          </p>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {MODULE_STATUS_LIST.map((mod) => (
            <Link
              key={mod.to}
              to={mod.to}
              className={`flex items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)] ${
                mod.implemented
                  ? 'border-[var(--tt-border)] bg-[var(--tt-surface)] hover:border-[var(--tt-border-strong)] hover:bg-[var(--tt-surface-warm)]'
                  : 'border-dashed border-[var(--tt-border-strong)] bg-[var(--tt-surface-warm)]/65 hover:bg-[var(--tt-surface-elevated)]/65'
              }`}
            >
              <span
                className={`truncate font-medium ${
                  mod.implemented ? 'text-[var(--tt-text)]' : 'text-[var(--tt-text-secondary)]'
                }`}
              >
                {mod.name}
              </span>
              {mod.implemented ? (
                <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-medium text-[var(--tt-sage-text)]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Active
                </span>
              ) : (
                <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[var(--tt-copper-text)]">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  Planned
                </span>
              )}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function OrgShareRing({ active, total }: { active: number; total: number }) {
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const ratio = total > 0 ? active / total : 0;
  const dashOffset = circumference * (1 - ratio);

  return (
    <svg
      width="68"
      height="68"
      viewBox="0 0 68 68"
      className="shrink-0"
      role="img"
      aria-label={`${active} of ${total} organizations active`}
    >
      <circle
        cx="34"
        cy="34"
        r={radius}
        fill="none"
        stroke="var(--tt-surface-elevated)"
        strokeWidth="7"
      />
      <circle
        cx="34"
        cy="34"
        r={radius}
        fill="none"
        stroke="var(--tt-accent)"
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={dashOffset}
        transform="rotate(-90 34 34)"
      />
      <text
        x="34"
        y="38"
        textAnchor="middle"
        className="fill-[var(--tt-text)] font-mono text-[11px] font-semibold"
      >
        {total > 0 ? `${Math.round(ratio * 100)}%` : '0%'}
      </text>
    </svg>
  );
}

function SummaryCard({
  title,
  to,
  icon: Icon,
  status,
  value,
  errorMessage,
  highlight = false,
}: {
  title: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  status: 'loading' | 'ready' | 'unavailable';
  value: number;
  errorMessage?: string;
  highlight?: boolean;
}) {
  return (
    <Link
      to={to}
      className={`group flex flex-col justify-between rounded-xl border p-4 shadow-[var(--tt-shadow-card)] transition-all hover:border-[var(--tt-border-strong)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)] ${
        highlight
          ? 'border-[var(--tt-border-strong)] bg-[var(--tt-surface)]'
          : 'border-[var(--tt-border)] bg-[var(--tt-surface)]'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--tt-text-muted)] transition-colors group-hover:text-[var(--tt-text)]">
          {title}
        </span>
        <div
          className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
            highlight
              ? 'border-[#DFB79C] bg-[var(--tt-copper-soft)] text-[var(--tt-copper-text)] dark:border-[#5D4334]'
              : 'border-[var(--tt-border)] bg-[var(--tt-surface-warm)] text-[var(--tt-text-muted)] group-hover:bg-[var(--tt-accent-soft)] group-hover:text-[var(--tt-accent)]'
          }`}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </div>
      </div>
      <div className="mt-3">
        {status === 'loading' ? (
          <div className="h-8 w-16 animate-pulse rounded bg-[var(--tt-surface-elevated)]" />
        ) : status === 'unavailable' ? (
          <div>
            <p className="text-sm font-semibold text-[#8B2D29] dark:text-[#EEA8A4]">Unavailable</p>
            {errorMessage && (
              <p
                className="mt-0.5 truncate text-[11px] text-[#8B2D29]/80 dark:text-[#EEA8A4]/80"
                title={errorMessage}
              >
                {errorMessage}
              </p>
            )}
          </div>
        ) : (
          <p className="font-mono text-2xl font-semibold text-[var(--tt-text)] tabular-nums">
            {formatInteger(value)}
          </p>
        )}
      </div>
    </Link>
  );
}
