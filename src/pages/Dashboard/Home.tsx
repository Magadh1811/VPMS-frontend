import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import PageMeta from "../../components/common/PageMeta";
import { API } from "../../api/axios";

type Spot = {
  id: string | number;
  name: string;
  level_id?: string | number;
  level_name?: string; 
  is_available: boolean;
};

export default function Home() {
  const [spots, setSpots] = useState<Spot[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        const res = await API.get("/parking/occupancy");
        if (!alive) return;
        setSpots(res.data || []);
        setErr(null);
      } catch (e: unknown) {
        if (
          typeof e === "object" &&
          e !== null &&
          "response" in e &&
          typeof (e as { response?: { data?: { message?: string } } }).response === "object"
        ) {
          const errObj = e as { response?: { data?: { message?: string } } };
          setErr(
            errObj.response?.data?.message ||
              (e instanceof Error ? e.message : undefined) ||
              "Failed to load spots"
          );
        } else if (e instanceof Error) {
          setErr(e.message || "Failed to load spots");
        } else {
          setErr("Failed to load spots");
        }
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const stats = useMemo(() => {
    const total = spots.length;
    const available = spots.filter((s) => s.is_available).length;
    const occupied = total - available;
    const availabilityPct = total ? Math.round((available / total) * 100) : 0;

    // group by level (if level_name or level_id present)
    const byLevel = spots.reduce<Record<string, { total: number; available: number }>>(
      (acc, s) => {
        const key = s.level_name || String(s.level_id || "Level");
        if (!acc[key]) acc[key] = { total: 0, available: 0 };
        acc[key].total += 1;
        if (s.is_available) acc[key].available += 1;
        return acc;
      },
      {},
    );

    return { total, available, occupied, availabilityPct, byLevel };
  }, [spots]);

  return (
    <>
      <PageMeta title="VPMS Dashboard" description="Vehicle Parking Management System – live availability" />

      {/* Top stats */}
      <div className="grid grid-cols-12 gap-4 md:gap-6 mb-6">
        <StatCard title="Total Spots" value={stats.total} />
        <StatCard title="Available" value={stats.available} accent="text-green-600" />
        <StatCard title="Occupied" value={stats.occupied} accent="text-rose-600" />
        <StatCard title="Availability" value={`${stats.availabilityPct}%`} />
      </div>

      {/* Actions */}
      <div className="mb-6 flex flex-wrap gap-3">
        <Link
          to="/parking/book"
          className="inline-flex items-center rounded-lg px-4 py-2 text-sm font-medium bg-gray-900 text-white hover:bg-gray-800 dark:bg-white dark:text-gray-900 dark:hover:bg-white/90"
        >
          + Book a Spot
        </Link>
        <Link
          to="/parking/history"
          className="inline-flex items-center rounded-lg px-4 py-2 text-sm font-medium border border-gray-200 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800/60"
        >
          My Bookings
        </Link>
        <Link
          to="/admin"
          className="inline-flex items-center rounded-lg px-4 py-2 text-sm font-medium border border-gray-200 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800/60"
        >
          Admin Panel
        </Link>
      </div>

      {/* Content */}
      <div className="grid grid-cols-12 gap-4 md:gap-6">
        {/* Availability by Level */}
        <div className="col-span-12 xl:col-span-5">
          <div className="rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
            <h3 className="text-base font-semibold mb-4">Availability by Level</h3>
            {loading ? (
              <Skeleton rows={4} />
            ) : err ? (
              <ErrorBanner message={err} />
            ) : (
              <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                {Object.entries(stats.byLevel).map(([level, data]) => {
                  const pct = data.total ? Math.round((data.available / data.total) * 100) : 0;
                  return (
                    <li key={level} className="py-3 flex items-center gap-3">
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{level}</span>
                          <span className="text-sm text-gray-500">
                            {data.available}/{data.total} free
                          </span>
                        </div>
                        <div className="mt-2 h-2 rounded bg-gray-200 dark:bg-gray-800 overflow-hidden">
                          <div
                            className="h-2 bg-gray-900 dark:bg-white"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </li>
                  );
                })}
                {Object.keys(stats.byLevel).length === 0 && (
                  <li className="py-6 text-sm text-gray-500">No level data.</li>
                )}
              </ul>
            )}
          </div>
        </div>

        {/* Spot list (compact) */}
        <div className="col-span-12 xl:col-span-7">
          <div className="rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
            <h3 className="text-base font-semibold mb-4">All Spots</h3>
            {loading ? (
              <Skeleton rows={6} />
            ) : err ? (
              <ErrorBanner message={err} />
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {spots.map((s) => (
                  <div
                    key={s.id}
                    className={`rounded-xl border p-3 text-sm ${
                      s.is_available
                        ? "border-gray-200 dark:border-gray-800"
                        : "border-rose-200/60 bg-rose-50/50 dark:border-rose-900/40 dark:bg-rose-950/20"
                    }`}
                  >
                    <div className="font-medium">{s.name}</div>
                    {(s.level_name || s.level_id) && (
                      <div className="text-xs text-gray-500">
                        {s.level_name || `Level ${s.level_id}`}
                      </div>
                    )}
                    <div
                      className={`mt-2 inline-flex items-center rounded-md px-2 py-0.5 text-xs ${
                        s.is_available
                          ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                          : "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300"
                      }`}
                    >
                      {s.is_available ? "Available" : "Occupied"}
                    </div>
                  </div>
                ))}
                {spots.length === 0 && (
                  <div className="text-sm text-gray-500">No spots found.</div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

/* --- small local components --- */
function StatCard({
  title,
  value,
  accent,
}: {
  title: string;
  value: string | number;
  accent?: string;
}) {
  return (
    <div className="col-span-12 sm:col-span-6 xl:col-span-3">
      <div className="rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
        <div className="text-sm text-gray-500">{title}</div>
        <div className={`mt-1 text-2xl font-semibold ${accent || ""}`}>{value}</div>
      </div>
    </div>
  );
}

function Skeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="animate-pulse space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-4 bg-gray-200 dark:bg-gray-800 rounded" />
      ))}
    </div>
  );
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-rose-200/60 bg-rose-50/50 p-3 text-sm text-rose-700 dark:border-rose-900/40 dark:bg-rose-950/20 dark:text-rose-300">
      {message}
    </div>
  );
}
