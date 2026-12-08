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
  Sparkles,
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
      icon: FileSearch,
    },
    {
      label: 'Active Recoveries',
      value: stats ? stats.activeReports : '—',
      icon: Clock,
    },
    {
      label: 'Items Reunited',
      value: stats ? stats.totalRecovered : '—',
      icon: PackageCheck,
    },
    {
      label: 'Recovery Success Rate',
      value: stats ? `${stats.recoveryRate}%` : '—',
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
    },
    {
      step: '02',
      title: 'Verify Ownership Claims',
      description:
        'Potential owners submit confidential proof of ownership while sensitive distinguishing details remain shielded.',
      icon: ShieldCheck,
    },
    {
      step: '03',
      title: 'Dual-Confirmed Handover',
      description:
        'Coordinate safely inside the claim thread and finalize recovery only when both parties confirm return.',
      icon: CheckCircle2,
    },
  ];

  const features = [
    {
      title: 'Privacy-First Verification',
      description:
        'Found-item identifying clues are never exposed publicly, preventing fraudulent claims and guesswork.',
      icon: Lock,
    },
    {
      title: 'Real-Time Activity Alerts',
      description:
        'Instant Socket.IO and persisted database notifications alert you the moment a claim or update occurs.',
      icon: BellRing,
    },
    {
      title: 'Structured Search & Filters',
      description:
        'Filter live MongoDB records across categories, locations, report dates, and current recovery status.',
      icon: Search,
    },
    {
      title: 'Audited Moderation & RBAC',
      description:
        'Role-based access control and immutable audit logs keep community reports trustworthy and accountable.',
      icon: Users,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <AmbientBackground />
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative mx-auto max-w-7xl px-4 pt-16 pb-14 sm:px-6 lg:px-8 lg:pt-24 lg:pb-20">
          <div className="mx-auto max-w-3xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2 rounded-full border border-blue-500/25 bg-blue-500/10 px-3.5 py-1.5 text-xs font-medium text-blue-300 mb-6"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Centralized Lost & Found Recovery Infrastructure</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05 }}
              className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-50 leading-[1.15]"
            >
              Recover lost belongings with{' '}
              <span className="bg-gradient-to-r from-blue-400 via-sky-300 to-blue-500 bg-clip-text text-transparent">
                verified trust
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="mt-5 text-base sm:text-lg text-slate-400 leading-relaxed"
            >
              FindIt connects people who have misplaced valuables with those who found them through
              structured reporting, confidential claim verification, and dual-confirmed handovers.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5"
            >
              <Link to="/report-lost" className="btn-primary w-full sm:w-auto px-6 py-3">
                <span>Report Lost Item</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/explore?reportType=FOUND" className="btn-secondary w-full sm:w-auto px-6 py-3">
                <Search className="h-4 w-4 text-blue-400" />
                <span>Explore Found Items</span>
              </Link>
            </motion.div>
          </div>

          {/* Live Platform Statistics */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.22 }}
            className="mt-14 grid grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {statItems.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="surface-card rounded-2xl p-5 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-medium text-slate-400">{stat.label}</p>
                    <p className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-slate-50">
                      {loading ? '...' : stat.value}
                    </p>
                  </div>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              );
            })}
          </motion.div>
        </section>

        {/* How FindIt Works */}
        <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 border-t border-slate-800/60">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">
              How FindIt Works
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-50">
              A structured three-step recovery pipeline
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Every report follows an auditable workflow designed to prevent impersonation and return
              items to their rightful owners.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.step} className="surface-card rounded-2xl p-6 relative overflow-hidden">
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-500">
                      STEP {s.step}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-100">{s.title}</h3>
                  <p className="mt-2 text-sm text-slate-400 leading-relaxed">{s.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Recently Reported Items (Live from Backend) */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 border-t border-slate-800/60">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">
                Live Directory
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-50">
                Recently Reported Items
              </h2>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-400 hover:text-blue-300"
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
                <p className="text-sm font-medium text-slate-200">No items reported yet.</p>
                <p className="mt-1 text-xs text-slate-400">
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
        <section id="trust-safety" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 border-t border-slate-800/60">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">
                Trust & Security Architecture
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-50">
                Engineered to protect both finders and owners
              </h2>
              <p className="mt-3 text-sm text-slate-400 leading-relaxed">
                Public lost-and-found boards often fail because private phone numbers leak or
                opportunists guess item details. FindIt enforces strict server-side privacy
                boundaries and transparent verification logs.
              </p>

              <div className="mt-6 rounded-2xl border border-blue-500/20 bg-blue-500/[0.06] p-5">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-semibold text-slate-100">
                      Zero Public Contact Exposure
                    </h4>
                    <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                      Emails, phone numbers, and distinguishing ownership clues are withheld from
                      public API payloads and unlocked only through authorized verification.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {features.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div key={feat.title} className="surface-card rounded-2xl p-5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800/90 border border-slate-700/70 text-blue-400 mb-4">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-sm font-semibold text-slate-100">{feat.title}</h3>
                    <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                      {feat.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800/75 bg-[#060911]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <BrandLogo size="sm" />
            <p className="mt-2 text-xs text-slate-500 max-w-sm">
              Smart Lost & Found Management Platform built with React, Express, MongoDB, and
              real-time Socket.IO alerts.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-400">
            <Link to="/explore" className="hover:text-slate-200">
              Explore Items
            </Link>
            <Link to="/report-lost" className="hover:text-slate-200">
              Report Lost
            </Link>
            <Link to="/report-found" className="hover:text-slate-200">
              Report Found
            </Link>
            <Link to="/login" className="hover:text-slate-200">
              Sign In
            </Link>
            <Link to="/register" className="hover:text-slate-200">
              Create Account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
