// src/pages/Admin/AdminPanel.tsx
import { useEffect, useState } from "react";
import API from "../../api/axios";
import PageMeta from "../../components/common/PageMeta";

type JsonLike = Record<string, unknown> | unknown[];

export default function AdminPanel() {
  // ---- Create Lot ----
  const [lotName, setLotName] = useState("");
  const [lotLoading, setLotLoading] = useState(false);
  const [lotMsg, setLotMsg] = useState<string | null>(null);
  const [lotErr, setLotErr] = useState<string | null>(null);

  async function handleCreateLot(e: React.FormEvent) {
    e.preventDefault();
    setLotMsg(null); setLotErr(null);
    if (!lotName.trim()) { setLotErr("Lot name is required."); return; }
    try {
      setLotLoading(true);
      await API.post("/parking-lots", { name: lotName.trim() });
      setLotMsg("Parking lot created.");
      setLotName("");
      // Optionally re-fetch reports/occupancy after create
      fetchOccupancy();
      fetchReports();
    } catch (e: unknown) {
      if (
        typeof e === "object" &&
        e !== null &&
        "response" in e &&
        typeof (e as { response?: unknown }).response === "object"
      ) {
        const err = e as { response?: { data?: { message?: string } }; message?: string };
        setLotErr(err?.response?.data?.message || err?.message || "Failed to create lot");
      } else if (typeof e === "object" && e !== null && "message" in e) {
        setLotErr(
          typeof (e as { message?: string }).message === "string"
            ? (e as { message?: string }).message ?? "Failed to create lot"
            : "Failed to create lot"
        );
      } else {
        setLotErr("Failed to create lot");
      }
    } finally {
      setLotLoading(false);
    }
  }

  // ---- Create Spot ----
  const [spotName, setSpotName] = useState("");
  const [levelId, setLevelId] = useState(""); // adjust if your API expects something else
  const [spotLoading, setSpotLoading] = useState(false);
  const [spotMsg, setSpotMsg] = useState<string | null>(null);
  const [spotErr, setSpotErr] = useState<string | null>(null);

  async function handleCreateSpot(e: React.FormEvent) {
    e.preventDefault();
    setSpotMsg(null); setSpotErr(null);
    if (!spotName.trim()) { setSpotErr("Spot name is required."); return; }
    // If your backend requires levelId, enforce it:
    // if (!levelId.trim()) { setSpotErr("Level ID is required."); return; }
    try {
      setSpotLoading(true);
      const payload: Record<string, unknown> = { name: spotName.trim() };
      if (levelId.trim()) payload.levelId = Number(levelId.trim());
      await API.post("/parking-spots", payload);
      setSpotMsg("Parking spot created.");
      setSpotName("");
      setLevelId("");
      fetchOccupancy();
      fetchReports();
    } catch (e: unknown) {
      if (
        typeof e === "object" &&
        e !== null &&
        "response" in e &&
        typeof (e as { response?: unknown }).response === "object"
      ) {
        const err = e as { response?: { data?: { message?: string } }; message?: string };
        setSpotErr(err?.response?.data?.message || err?.message || "Failed to create spot");
      } else if (typeof e === "object" && e !== null && "message" in e) {
        setSpotErr(
          typeof (e as { message?: string }).message === "string"
            ? (e as { message?: string }).message ?? "Failed to create spot"
            : "Failed to create spot"
        );
      } else {
        setSpotErr("Failed to create spot");
      }
    } finally {
      setSpotLoading(false);
    }
  }

  // ---- Delete Spot ----
  const [deleteSpotId, setDeleteSpotId] = useState("");
  const [delLoading, setDelLoading] = useState(false);
  const [delMsg, setDelMsg] = useState<string | null>(null);
  const [delErr, setDelErr] = useState<string | null>(null);

  async function handleDeleteSpot(e: React.FormEvent) {
    e.preventDefault();
    setDelMsg(null); setDelErr(null);
    if (!deleteSpotId.trim()) { setDelErr("Spot ID is required."); return; }
    try {
      setDelLoading(true);
      await API.delete(`/parking-spots/${encodeURIComponent(deleteSpotId.trim())}`);
      setDelMsg(`Spot ${deleteSpotId.trim()} deleted.`);
      setDeleteSpotId("");
      fetchOccupancy();
      fetchReports();
    } catch (e: unknown) {
      if (
        typeof e === "object" &&
        e !== null &&
        "response" in e &&
        typeof (e as { response?: unknown }).response === "object"
      ) {
        const err = e as { response?: { data?: { message?: string } }; message?: string };
        setDelErr(err?.response?.data?.message || err?.message || "Failed to delete spot");
      } else if (typeof e === "object" && e !== null && "message" in e) {
        setDelErr(
          typeof (e as { message?: string }).message === "string"
            ? (e as { message?: string }).message ?? "Failed to delete spot"
            : "Failed to delete spot"
        );
      } else {
        setDelErr("Failed to delete spot");
      }
    } finally {
      setDelLoading(false);
    }
  }

  // ---- Occupancy & Reports ----
  const [occupancy, setOccupancy] = useState<JsonLike | null>(null);
  const [occLoading, setOccLoading] = useState(false);
  const [occErr, setOccErr] = useState<string | null>(null);

  const [reports, setReports] = useState<JsonLike | null>(null);
  const [repLoading, setRepLoading] = useState(false);
  const [repErr, setRepErr] = useState<string | null>(null);

  async function fetchOccupancy() {
    try {
      setOccLoading(true);
      setOccErr(null);
      const res = await API.get("/parking/occupancy");
      setOccupancy(res.data ?? null);
    } catch (e: unknown) {
      if (
        typeof e === "object" &&
        e !== null &&
        "response" in e &&
        typeof (e as { response?: unknown }).response === "object"
      ) {
        const err = e as { response?: { data?: { message?: string } }; message?: string };
        setOccErr(err?.response?.data?.message || err?.message || "Failed to fetch occupancy");
      } else if (typeof e === "object" && e !== null && "message" in e) {
        setOccErr(
          typeof (e as { message?: string }).message === "string"
            ? (e as { message?: string }).message ?? "Failed to fetch occupancy"
            : "Failed to fetch occupancy"
        );
      } else {
        setOccErr("Failed to fetch occupancy");
      }
      setOccupancy(null);
    } finally {
      setOccLoading(false);
    }
  }

  async function fetchReports() {
    try {
      setRepLoading(true);
      setRepErr(null);
      const res = await API.get("/parking/reports");
      setReports(res.data ?? null);
    } catch (e: unknown) {
      if (
        typeof e === "object" &&
        e !== null &&
        "response" in e &&
        typeof (e as { response?: unknown }).response === "object"
      ) {
        const err = e as { response?: { data?: { message?: string } }; message?: string };
        setRepErr(err?.response?.data?.message || err?.message || "Failed to fetch reports");
      } else if (typeof e === "object" && e !== null && "message" in e) {
        setRepErr(
          typeof (e as { message?: string }).message === "string"
            ? (e as { message?: string }).message ?? "Failed to fetch reports"
            : "Failed to fetch reports"
        );
      } else {
        setRepErr("Failed to fetch reports");
      }
      setReports(null);
    } finally {
      setRepLoading(false);
    }
  }

  useEffect(() => {
    fetchOccupancy();
    fetchReports();
  }, []);

  return (
    <>
      <PageMeta title="Admin Panel" description="Manage lots, spots, and view reports" />

      <div className="grid grid-cols-12 gap-4 md:gap-6">
        {/* Create Lot */}
        <section className="col-span-12 xl:col-span-4">
          <Card title="Create Parking Lot">
            {lotMsg && <Success>{lotMsg}</Success>}
            {lotErr && <ErrorMsg>{lotErr}</ErrorMsg>}
            <form onSubmit={handleCreateLot} className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Lot Name</label>
                <input
                  value={lotName}
                  onChange={(e) => setLotName(e.target.value)}
                  placeholder="e.g. Main Lot"
                  className="w-full rounded-lg border border-gray-200 dark:border-gray-800 bg-transparent p-2.5"
                />
              </div>
              <button
                disabled={lotLoading}
                className="rounded-lg px-4 py-2 text-sm font-medium bg-gray-900 text-white hover:bg-gray-800 disabled:opacity-60 dark:bg-white dark:text-gray-900 dark:hover:bg-white/90"
              >
                {lotLoading ? "Creating..." : "Create Lot"}
              </button>
            </form>
          </Card>
        </section>

        {/* Create / Delete Spot */}
        <section className="col-span-12 xl:col-span-4">
          <Card title="Create Parking Spot">
            {spotMsg && <Success>{spotMsg}</Success>}
            {spotErr && <ErrorMsg>{spotErr}</ErrorMsg>}
            <form onSubmit={handleCreateSpot} className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Spot Name</label>
                <input
                  value={spotName}
                  onChange={(e) => setSpotName(e.target.value)}
                  placeholder="e.g. A-101"
                  className="w-full rounded-lg border border-gray-200 dark:border-gray-800 bg-transparent p-2.5"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Level ID <span className="text-gray-400">(optional)</span>
                </label>
                <input
                  value={levelId}
                  onChange={(e) => setLevelId(e.target.value)}
                  placeholder="e.g. 1"
                  className="w-full rounded-lg border border-gray-200 dark:border-gray-800 bg-transparent p-2.5"
                />
              </div>
              <button
                disabled={spotLoading}
                className="rounded-lg px-4 py-2 text-sm font-medium bg-gray-900 text-white hover:bg-gray-800 disabled:opacity-60 dark:bg-white dark:text-gray-900 dark:hover:bg-white/90"
              >
                {spotLoading ? "Creating..." : "Create Spot"}
              </button>
            </form>
          </Card>

          <Card title="Delete Spot" className="mt-6">
            {delMsg && <Success>{delMsg}</Success>}
            {delErr && <ErrorMsg>{delErr}</ErrorMsg>}
            <form onSubmit={handleDeleteSpot} className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Spot ID</label>
                <input
                  value={deleteSpotId}
                  onChange={(e) => setDeleteSpotId(e.target.value)}
                  placeholder="e.g. 42"
                  className="w-full rounded-lg border border-gray-200 dark:border-gray-800 bg-transparent p-2.5"
                />
              </div>
              <button
                disabled={delLoading}
                className="rounded-lg px-4 py-2 text-sm font-medium border border-gray-200 hover:bg-gray-50 disabled:opacity-60 dark:border-gray-800 dark:hover:bg-gray-800/60"
              >
                {delLoading ? "Deleting..." : "Delete Spot"}
              </button>
            </form>
          </Card>
        </section>

        {/* Occupancy & Reports */}
        <section className="col-span-12 xl:col-span-4">
          <Card title="Occupancy">
            {occLoading ? (
              <Skeleton rows={4} />
            ) : occErr ? (
              <ErrorMsg>{occErr}</ErrorMsg>
            ) : occupancy ? (
              <PreJson data={occupancy} />
            ) : (
              <Empty>no occupancy data</Empty>
            )}
            <div className="mt-3">
              <button
                onClick={fetchOccupancy}
                className="rounded-lg px-3 py-1.5 text-xs font-medium border border-gray-200 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800/60"
              >
                Refresh
              </button>
            </div>
          </Card>

          <Card title="Reports" className="mt-6">
            {repLoading ? (
              <Skeleton rows={4} />
            ) : repErr ? (
              <ErrorMsg>{repErr}</ErrorMsg>
            ) : reports ? (
              <PreJson data={reports} />
            ) : (
              <Empty>no reports</Empty>
            )}
            <div className="mt-3">
              <button
                onClick={fetchReports}
                className="rounded-lg px-3 py-1.5 text-xs font-medium border border-gray-200 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800/60"
              >
                Refresh
              </button>
            </div>
          </Card>
        </section>
      </div>
    </>
  );
}

/* ---------- tiny UI helpers ---------- */
function Card({
  title,
  children,
  className = "",
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-2xl border border-gray-200 dark:border-gray-800 p-5 ${className}`}>
      <h3 className="text-base font-semibold mb-4">{title}</h3>
      {children}
    </div>
  );
}

function Success({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-3 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700 dark:border-green-900/40 dark:bg-green-900/20 dark:text-green-300">
      {children}
    </div>
  );
}

function ErrorMsg({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-3 rounded-xl border border-rose-200/60 bg-rose-50/50 p-3 text-sm text-rose-700 dark:border-rose-900/40 dark:bg-rose-950/20 dark:text-rose-300">
      {children}
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <div className="text-sm text-gray-500">{children}</div>;
}

function Skeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="animate-pulse space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-3 bg-gray-200 dark:bg-gray-800 rounded" />
      ))}
    </div>
  );
}

function PreJson({ data }: { data: JsonLike }) {
  return (
    <pre className="text-xs overflow-auto rounded-lg bg-gray-50 dark:bg-gray-800/40 p-3">
      {safeStringify(data)}
    </pre>
  );
}

function safeStringify(v: unknown) {
  try {
    return JSON.stringify(v, null, 2);
  } catch {
    return String(v);
  }
}
