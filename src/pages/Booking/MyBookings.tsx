import { useEffect, useState } from "react";
import API from "../../api/axios";
import PageMeta from "../../components/common/PageMeta";

type Booking = {
  id: string | number;
  spot_name?: string;
  vehicle_id?: string;
  start_time?: string; // ISO
  end_time?: string | null; // ISO or null if active
  status?: string; // optional
};

export default function MyBookings() {
  const [rows, setRows] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        const res = await API.get("/parking/history");
        if (!alive) return;
        setRows(res.data || []);
      } catch (e: unknown) {
        if (typeof e === "object" && e !== null) {
          const errObj = e as { response?: { data?: { message?: string } }, message?: string };
          setErr(
            errObj.response?.data?.message ||
            errObj.message ||
            "Failed to load bookings"
          );
        } else {
          setErr("Failed to load bookings");
        }
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  return (
    <>
      <PageMeta title="My Bookings" description="Your parking history and active bookings" />
      <div className="rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
        <h1 className="text-lg font-semibold mb-4">My Bookings</h1>

        {loading ? (
          <div className="animate-pulse space-y-2">
            <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded" />
            <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded" />
            <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded" />
          </div>
        ) : err ? (
          <div className="rounded-xl border border-rose-200/60 bg-rose-50/50 p-3 text-sm text-rose-700 dark:border-rose-900/40 dark:bg-rose-950/20 dark:text-rose-300">
            {err}
          </div>
        ) : rows.length === 0 ? (
          <div className="text-sm text-gray-500">No bookings yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left border-b border-gray-200 dark:border-gray-800">
                  <th className="py-2 pr-4">Booking ID</th>
                  <th className="py-2 pr-4">Spot</th>
                  <th className="py-2 pr-4">Vehicle</th>
                  <th className="py-2 pr-4">Start</th>
                  <th className="py-2 pr-4">End/Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((b) => (
                  <tr key={b.id} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="py-2 pr-4">{b.id}</td>
                    <td className="py-2 pr-4">{b.spot_name || "-"}</td>
                    <td className="py-2 pr-4">{b.vehicle_id || "-"}</td>
                    <td className="py-2 pr-4">{b.start_time ? new Date(b.start_time).toLocaleString() : "-"}</td>
                    <td className="py-2 pr-4">
                      {b.end_time
                        ? new Date(b.end_time).toLocaleString()
                        : (b.status || "Active")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
