import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Search,
  ShieldCheck,
  BellRing,
  CheckCircle2,
  FileSearch,
  Lock,
  Users,
  PackageCheck,
  Clock,
} from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { AmbientBackground } from '../components/common/AmbientBackground';
import { BrandLogo } from '../components/common/BrandLogo';
import { ItemCard, ItemCardSkeleton } from '../components/items/ItemCard';
import { itemService } from '../services/itemService';

export default function Home() {
  const [stats, setStats] = useState(null);
  const [recentItems, setRecentItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadLandingData = async () => {
      try {
        const [statsRes, itemsRes] = await Promise.all([
          itemService.getPublicStats(),
          itemService.getItems({ limit: 6, sort: 'latest' }),
        ]);
        if (!active) return;
        setStats(statsRes);
        setRecentItems(itemsRes.items || []);
      } catch {
        // Gracefully show empty state if API is unreachable
      } finally {
        if (active) setLoading(false);
      }
    };
    loadLandingData();
    return () => {
      active = false;
    };
  }, []);

  const statItems = [
    {
      label: 'Total Reports Logged',
      value: stats ? stats.totalReports : '—',
      tag: 'LIVE TELEMETRY',
      icon: FileSearch,
    },
    {
      label: 'Active Recoveries',
      value: stats ? stats.activeReports : '—',
      tag: 'IN PROGRESS',
      icon: Clock,
    },
    {
      label: 'Items Reunited',
      value: stats ? stats.totalRecovered : '—',
      tag: 'VERIFIED',
      icon: PackageCheck,
    },
    {
      label: 'Recovery Success Rate',
      value: stats ? `${stats.recoveryRate}%` : '—',
      tag: 'PLATFORM INDEX',
      icon: CheckCircle2,
    },
  ];

  const steps = [
    {
      step: '01',
      title: 'Report Lost or Found',
      description:
        'Log belongings with structured categories, location context, timestamps, and private verification clues.',
      icon: FileSearch,
      tagColor: 'text-[#D4A853]',
    },
    {
      step: '02',
      title: 'Verify Ownership Claims',
      description:
        'Potential owners submit confidential proof of ownership while sensitive distinguishing details remain shielded.',
      icon: ShieldCheck,
      tagColor: 'text-sky-400',
    },
    {
      step: '03',
      title: 'Dual-Confirmed Handover',
      description:
        'Coordinate safely inside the claim thread and finalize recovery only when both parties confirm return.',
      icon: CheckCircle2,
      tagColor: 'text-emerald-400',
    },
  ];

  const features = [
    {
      tag: 'ZERO-LEAK PRIVACY',
      title: 'Privacy-First Verification',
      description:
        'Found-item identifying clues are never exposed publicly, preventing fraudulent claims and guesswork.',
      icon: Lock,
    },
    {
      tag: 'SOCKET.IO STREAM',
      title: 'Real-Time Activity Alerts',
      description:
        'Instant Socket.IO and persisted database notifications alert you the moment a claim or update occurs.',
      icon: BellRing,
    },
    {
      tag: 'MULTI-INDEX QUERY',
      title: 'Structured Search & Filters',
      description:
        'Filter live MongoDB records across categories, locations, report dates, and current recovery status.',
      icon: Search,
    },
    {
      tag: 'RBAC & AUDIT TRAIL',
      title: 'Audited Moderation & RBAC',
      description:
        'Role-based access control and immutable audit logs keep community reports trustworthy and accountable.',
      icon: Users,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <AmbientBackground variant="landing" />
      <Navbar />

      <main className="flex-1">
        {/* CrEdEnCe Editorial Hero Section */}
        <section className="relative mx-auto max-w-7xl px-4 pt-16 pb-16 sm:px-6 lg:px-8 lg:pt-24 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="inline-flex items-center gap-2.5 rounded-full border border-white/14 bg-[#0E0E12]/75 px-3.5 py-1.5 backdrop-blur-md font-mono text-[10px] tracking-[0.14em] text-[#B4B4C4] mb-6"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]" />
                <span>RECOVERY INTELLIGENCE PLATFORM</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.05 }}
                className="font-serif text-5xl sm:text-6xl lg:text-[74px] font-normal tracking-[-0.03em] leading-[0.98] text-[#F5F5F7]"
              >
                Recover lost belongings with{' '}
                <em className="text-[#A9A9B4] italic">verified trust</em>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="mt-6 max-w-xl text-sm sm:text-[15px] text-[#9A9AA8] leading-relaxed"
              >
                FindIt connects people who have misplaced valuables with those who found them
                through structured reporting, confidential claim verification, and dual-confirmed
                handovers.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.15 }}
                className="mt-8 flex flex-col sm:flex-row items-center gap-3.5"
              >
                <Link to="/report-lost" className="btn-primary w-full sm:w-auto px-6 py-3">
                  <span>Report Lost Item</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/explore?reportType=FOUND"
                  className="btn-secondary w-full sm:w-auto px-6 py-3"
                >
                  <Search className="h-4 w-4 text-sky-400" />
                  <span>Explore Found Items</span>
                </Link>
              </motion.div>

              <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/[0.09] pt-6">
                <div>
                  <strong className="block text-xs font-semibold text-[#F5F5F7]">
                    Confidential Clues
                  </strong>
                  <span className="mt-1 block text-[11px] text-[#777786]">
                    Shielded server-side
                  </span>
                </div>
                <div>
                  <strong className="block text-xs font-semibold text-[#F5F5F7]">
                    Dual Handover
                  </strong>
                  <span className="mt-1 block text-[11px] text-[#777786]">
                    Two-party sign-off
                  </span>
                </div>
                <div>
                  <strong className="block text-xs font-semibold text-[#F5F5F7]">
                    Socket.IO Alerts
                  </strong>
                  <span className="mt-1 block text-[11px] text-[#777786]">
                    Instant claim updates
                  </span>
                </div>
              </div>
            </div>

            {/* Right Spotlight Obsidian Telemetry Card */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.18 }}
              className="lg:col-span-5 command-banner rounded-2xl p-6 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-white/[0.09] pb-4">
                <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.14em] text-[#9A9AA8]">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]" />
                  <span>LIVE ENGINE TELEMETRY</span>
                </div>
                <span className="rounded-full border border-[#D4A853]/35 bg-[#D4A853]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#D4A853]">
                  REALTIME DB
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div className="rounded-xl border border-white/[0.08] bg-[#070709]/70 p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#777786]">
                    Lost Logged
                  </p>
                  <p className="mt-1.5 font-serif text-3xl text-[#D4A853]">
                    {loading ? '...' : stats?.totalLost ?? 0}
                  </p>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-[#070709]/70 p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#777786]">
                    Found Logged
                  </p>
                  <p className="mt-1.5 font-serif text-3xl text-sky-400">
                    {loading ? '...' : stats?.totalFound ?? 0}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-[#070709]/70 p-4 flex items-center justify-between">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#777786]">
                    Verified Recovery Rate
                  </p>
                  <p className="mt-1 font-serif text-3xl text-emerald-400">
                    {loading ? '...' : `${stats?.recoveryRate ?? 0}%`}
                  </p>
                </div>
                <Link to="/explore" className="btn-primary !py-2 !px-3.5 text-xs">
                  Browse Live
                </Link>
              </div>
            </motion.div>
          </div>

          {/* CrEdEnCe Metrics Strip */}
          <div className="mt-16 grid grid-cols-2 lg:grid-cols-4 border-y border-white/[0.09] bg-[#0A0A0E]/60 backdrop-blur-md">
            {statItems.map((stat, idx) => (
              <div
                key={stat.label}
                className={`p-6 sm:p-7 ${
                  idx < statItems.length - 1 ? 'border-r border-white/[0.09]' : ''
                }`}
              >
                <span className="font-mono text-[9px] tracking-[0.14em] text-[#777786]">
                  {stat.tag}
                </span>
                <strong className="mt-2 block font-serif text-3xl sm:text-4xl font-normal text-[#F5F5F7]">
                  {loading ? '...' : stat.value}
                </strong>
                <span className="mt-1.5 block text-xs text-[#9A9AA8]">{stat.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* How FindIt Works */}
        <section
          id="how-it-works"
          className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 border-t border-white/[0.09]"
        >
          <div className="max-w-2xl">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-sky-400">
              HOW FINDIT WORKS
            </span>
            <h2 className="mt-2 font-serif text-3xl sm:text-5xl font-normal tracking-tight text-[#F5F5F7]">
              A structured three-step recovery pipeline
            </h2>
            <p className="mt-3 text-sm text-[#9A9AA8]">
              Every report follows an auditable workflow designed to prevent impersonation and return
              items to their rightful owners.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
            {steps.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.step} className="surface-card surface-card-hover rounded-xl p-6">
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04]">
                      <Icon className={`h-5 w-5 ${s.tagColor}`} />
                    </div>
                    <span className="font-mono text-[10px] font-semibold tracking-[0.14em] text-[#777786]">
                      STEP {s.step}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-medium text-[#F5F5F7]">{s.title}</h3>
                  <p className="mt-2 text-xs text-[#9A9AA8] leading-relaxed">{s.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Recently Reported Items (Live from Backend) */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 border-t border-white/[0.09]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D4A853]">
                LIVE DIRECTORY
              </span>
              <h2 className="mt-2 font-serif text-3xl sm:text-5xl font-normal tracking-tight text-[#F5F5F7]">
                Recently Reported Items
              </h2>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300"
            >
              Browse all reports
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              Array.from({ length: 3 }).map((_, idx) => <ItemCardSkeleton key={idx} />)
            ) : recentItems.length === 0 ? (
              <div className="col-span-full surface-card rounded-2xl p-10 text-center">
                <p className="text-sm font-semibold text-[#F5F5F7]">No items reported yet.</p>
                <p className="mt-1 text-xs text-[#9A9AA8]">
                  Be the first to report a lost or found belonging.
                </p>
                <div className="mt-4 flex justify-center gap-3">
                  <Link to="/report-lost" className="btn-primary text-xs">
                    Report Lost Item
                  </Link>
                  <Link to="/report-found" className="btn-secondary text-xs">
                    Report Found Item
                  </Link>
                </div>
              </div>
            ) : (
              recentItems.map((item) => <ItemCard key={item._id} item={item} />)
            )}
          </div>
        </section>

        {/* Features & Trust and Safety */}
        <section
          id="trust-safety"
          className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 border-t border-white/[0.09]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-violet-400">
                TRUST &amp; SECURITY ARCHITECTURE
              </span>
              <h2 className="mt-2 font-serif text-3xl sm:text-5xl font-normal tracking-tight text-[#F5F5F7] leading-[1.08]">
                Engineered to protect both finders and owners
              </h2>
              <p className="mt-4 text-sm text-[#9A9AA8] leading-relaxed">
                Public lost-and-found boards often fail because private phone numbers leak or
                opportunists guess item details. FindIt enforces strict server-side privacy
                boundaries and transparent verification logs.
              </p>

              <div className="mt-6 command-banner rounded-xl p-5">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-semibold text-[#F5F5F7]">
                      Zero Public Contact Exposure
                    </h4>
                    <p className="mt-1 text-xs text-[#9A9AA8] leading-relaxed">
                      Emails, phone numbers, and distinguishing ownership clues are withheld from
                      public API payloads and unlocked only through authorized verification.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {features.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div key={feat.title} className="surface-card surface-card-hover rounded-xl p-5">
                    <span className="font-mono text-[9px] tracking-[0.14em] text-[#B4B4C4]">
                      {feat.tag}
                    </span>
                    <div className="mt-3 flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-sky-400 mb-3">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="font-display text-base font-medium text-[#F5F5F7]">
                      {feat.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#9A9AA8] leading-relaxed">
                      {feat.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.09] bg-[#060609]/90 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <BrandLogo size="sm" />
            <p className="mt-2.5 text-xs text-[#777786] max-w-sm">
              Smart Lost &amp; Found Management Platform built with React, Express, MongoDB, and
              real-time Socket.IO alerts.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs text-[#9A9AA8]">
            <Link to="/explore" className="hover:text-[#F5F5F7]">
              Explore Items
            </Link>
            <Link to="/report-lost" className="hover:text-[#F5F5F7]">
              Report Lost
            </Link>
            <Link to="/report-found" className="hover:text-[#F5F5F7]">
              Report Found
            </Link>
            <Link to="/login" className="hover:text-[#F5F5F7]">
              Sign In
            </Link>
            <Link to="/register" className="hover:text-[#F5F5F7]">
              Create Account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
