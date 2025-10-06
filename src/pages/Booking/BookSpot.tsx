import { useEffect, useState } from "react";
import API from "../../api/axios";
import PageMeta from "../../components/common/PageMeta";

type Spot = { id: string | number; name: string; is_available: boolean; level_name?: string; };

export default function BookSpot() {
  const [spots, setSpots] = useState<Spot[]>([]);
  const [spotId, setSpotId] = useState<string>("");
  const [vehicleId, setVehicleId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        const res = await API.get("/vehicles");
        if (!alive) return;
        const onlyAvailable = (res.data || []).filter((s: Spot) => s.is_available);
        setSpots(onlyAvailable);
      } catch (e: unknown) {
        if (e && typeof e === "object" && "response" in e && e.response && typeof e.response === "object" && "data" in e.response && e.response.data && typeof e.response.data === "object" && "message" in e.response.data) {
          interface APIError {
            response: {
              data: {
                message: string;
              };
            };
          }
          setErr((e as APIError).response.data.message);
        } else if (e && typeof e === "object" && "message" in e) {
          setErr((e as { message?: string }).message || "An error occurred");
        } else {
          setErr("Failed to load spots");
        }
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null); setErr(null);
    if (!spotId || !vehicleId) {
      setErr("Please select a spot and enter vehicle ID.");
      return;
    }
    try {
      setSubmitting(true);
      await API.post("/parking/book", {
        spot_id: spotId,
        vehicle_id: vehicleId,
      });
      setMsg("Spot booked successfully!");
      setVehicleId("");
    } catch (e: unknown) {
      if (
        e &&
        typeof e === "object" &&
        "response" in e &&
        e.response &&
        typeof e.response === "object" &&
        "data" in e.response &&
        e.response.data &&
        typeof e.response.data === "object" &&
        "message" in e.response.data
      ) {
        interface APIError {
          response: {
            data: {
              message: string;
            };
          };
        }
        setErr((e as APIError).response.data.message);
      } else if (e && typeof e === "object" && "message" in e) {
        setErr((e as { message?: string }).message || "An error occurred");
      } else {
        setErr("Booking failed");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageMeta title="Book a Spot" description="Reserve a parking spot" />
      <div className="max-w-xl mx-auto rounded-2xl border border-gray-200 dark:border-gray-800 p-6">
        <h1 className="text-lg font-semibold mb-4">Book a Spot</h1>

        {loading ? (
          <div className="animate-pulse h-4 bg-gray-200 dark:bg-gray-800 rounded w-1/2" />
        ) : err ? (
          <div className="rounded-xl border border-rose-200/60 bg-rose-50/50 p-3 text-sm text-rose-700 dark:border-rose-900/40 dark:bg-rose-950/20 dark:text-rose-300">
            {err}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {msg && (
              <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700 dark:border-green-900/40 dark:bg-green-900/20 dark:text-green-300">
                {msg}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-1">Available Spot</label>
              <select
                value={spotId}
                onChange={(e) => setSpotId(e.target.value)}
                className="w-full rounded-lg border border-gray-200 dark:border-gray-800 bg-transparent p-2.5"
              >
                <option value="">Select a spot</option>
                {spots.map((s) => (
                  <option key={s.id} value={String(s.id)}>
                    {s.name}{s.level_name ? ` — ${s.level_name}` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Vehicle ID / Number</label>
              <input
                value={vehicleId}
                onChange={(e) => setVehicleId(e.target.value)}
                placeholder="e.g. MH12AB1234"
                className="w-full rounded-lg border border-gray-200 dark:border-gray-800 bg-transparent p-2.5"
              />
            </div>

            <button
              disabled={submitting}
              className="rounded-lg px-4 py-2 text-sm font-medium bg-gray-900 text-white hover:bg-gray-800 disabled:opacity-60 dark:bg-white dark:text-gray-900 dark:hover:bg-white/90"
            >
              {submitting ? "Booking..." : "Book Spot"}
            </button>
          </form>
        )}
      </div>
    </>
  );
}