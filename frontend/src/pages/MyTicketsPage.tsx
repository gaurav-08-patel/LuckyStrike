import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import MetaData from "../components/MetaData";
import SiteHeader from "../components/SiteHeader";
import { useAuth } from "../context/AuthContext";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

type TicketStatusFilter = "all" | "active" | "won" | "lost";

type MyTicketApiItem = {
  id: number;
  ticketCode: string;
  ticketStatus: string;
  createdAt: string;
  draw: {
    id: number;
    drawCode: string;
    title: string;
    prizeTitle: string;
    prizeAmount: number;
    ticketPrice: number;
    drawAt: string;
    expiresAt: string;
    drawStatus: string;
  };
};

type MyTicketApiResponse = {
  tickets: MyTicketApiItem[];
  total: number;
  filter?: string;
  summary?: {
    all: number;
    active: number;
    won: number;
    lost: number;
  };
};

type DrawGroup = {
  drawId: number;
  drawCode: string;
  title: string;
  prizeTitle: string;
  prizeAmount: number;
  drawStatus: string;
  drawAt: string;
  expiresAt: string;
  tickets: MyTicketApiItem[];
};

const filterOptions: { key: TicketStatusFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "won", label: "Won" },
  { key: "lost", label: "Lost" },
];

function toLocalTime(utcValue: string) {
  if (!utcValue) {
    return "";
  }

  const normalizedValue =
    utcValue.includes("T") || utcValue.includes(" ")
      ? utcValue.replace(" ", "T")
      : utcValue;

  const hasExplicitTimezone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(normalizedValue);
  const date = new Date(
    hasExplicitTimezone ? normalizedValue : `${normalizedValue}Z`,
  );

  if (Number.isNaN(date.getTime())) {
    return utcValue;
  }

  return new Intl.DateTimeFormat("en-IN", {
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function formatDate(value: string) {
  return toLocalTime(value);
}

function formatPrize(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(amount);
}

function getDrawStatusClasses(status: string) {
  const normalized = status.toLowerCase();

  if (normalized === "completed" || normalized === "finished") {
    return "bg-[#dff9e8] text-[#126c44] border-[#D81B60] shadow-[0_12px_32px_rgba(255,45,120,0.10)]";
  }

  if (normalized === "closed" || normalized === "expired") {
    return "bg-[#eceae7] text-[#4d4b49] border-[#6B7A72] shadow-[0_12px_32px_rgba(255,45,120,0.10)]";
  }

  if (normalized === "active" || normalized === "live") {
    return "bg-[#FFD6E8] text-[#FF2D78] border-[#FF2D78] shadow-[0_12px_32px_rgba(255,45,120,0.10)]";
  }

  return "bg-[#fde7ef] text-[#8d1d59] border-[#d94b8a] shadow-[0_12px_32px_rgba(255,45,120,0.10)]";
}

function getTicketStatusClasses(status: string) {
  const normalized = status.toLowerCase();

  if (normalized === "won") {
    return "bg-[#FFE7F0] text-[#D81B60] border-[#D81B60] shadow-[0_12px_32px_rgba(255,45,120,0.10)]";
  }

  if (normalized === "lost") {
    return "bg-[#ffe2e2] text-[#a92525] border-[#d14343] shadow-[0_12px_32px_rgba(255,45,120,0.10)]";
  }

  if (normalized === "active" || normalized === "pending") {
    return "bg-[#FFD6E8] text-[#FF2D78] border-[#FF2D78] shadow-[0_12px_32px_rgba(255,45,120,0.10)]";
  }

  return "bg-[#eceae7] text-[#4d4b49] border-[#6B7A72] shadow-[0_12px_32px_rgba(255,45,120,0.10)]";
}

function getTicketCardTheme(status: string) {
  const normalized = status.toLowerCase();

  if (normalized === "won") {
    return "bg-white";
  }

  if (normalized === "lost") {
    return "bg-white";
  }

  return "bg-white";
}

function MyTicketsPage() {
  const { isLoggedIn, isAuthReady } = useAuth();
  const navigate = useNavigate();
  const [selectedStatus, setSelectedStatus] =
    useState<TicketStatusFilter>("all");
  const [tickets, setTickets] = useState<MyTicketApiItem[]>([]);
  const [summary, setSummary] = useState({
    all: 0,
    active: 0,
    won: 0,
    lost: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoggedIn) {
      setTickets([]);
      setLoading(false);
      return;
    }

    const fetchTickets = async () => {
      const token = localStorage.getItem("luckyStrikeToken");

      if (!token) {
        setTickets([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const query =
          selectedStatus === "all" ? "" : `?status=${selectedStatus}`;
        const response = await fetch(`${API_BASE_URL}/api/my-tickets${query}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Unable to load tickets.");
        }

        const data = (await response.json()) as MyTicketApiResponse;
        setTickets(Array.isArray(data.tickets) ? data.tickets : []);
        setSummary(
          data.summary || {
            all: 0,
            active: 0,
            won: 0,
            lost: 0,
          },
        );
      } catch (error) {
        console.warn("Tickets failed to load:", error);
        setTickets([]);
        setSummary({ all: 0, active: 0, won: 0, lost: 0 });
      } finally {
        setLoading(false);
      }
    };

    void fetchTickets();
  }, [isLoggedIn, selectedStatus]);

  const groupedTickets = useMemo<DrawGroup[]>(() => {
    const groups = new Map<number, DrawGroup>();

    tickets.forEach((ticket) => {
      const draw = ticket.draw;
      const existing = groups.get(draw.id);

      if (existing) {
        existing.tickets.push(ticket);
        return;
      }

      groups.set(draw.id, {
        drawId: draw.id,
        drawCode: draw.drawCode,
        title: draw.title,
        prizeTitle: draw.prizeTitle,
        prizeAmount: draw.prizeAmount,
        drawStatus: draw.drawStatus,
        drawAt: draw.drawAt,
        expiresAt: draw.expiresAt,
        tickets: [ticket],
      });
    });

    const sortedGroups = Array.from(groups.values()).map((group) => ({
      ...group,
      tickets: [...group.tickets].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    }));

    return sortedGroups.sort((a, b) => {
      const aLatest = Math.max(
        ...a.tickets.map((ticket) => new Date(ticket.createdAt).getTime()),
      );
      const bLatest = Math.max(
        ...b.tickets.map((ticket) => new Date(ticket.createdAt).getTime()),
      );

      return bLatest - aLatest;
    });
  }, [tickets]);

  const counts = useMemo(() => {
    return {
      all: summary.all,
      active: summary.active,
      won: summary.won,
      lost: summary.lost,
    };
  }, [summary]);

  if (!isAuthReady) {
    return (
      <main className="min-h-screen bg-white text-ink">
        <SiteHeader
          brand={
            <>
              Lucky<span className="text-red">Strike</span>
            </>
          }
        />
        <section className="mx-auto max-w-[1100px] px-6 py-16 text-center text-sm font-bold uppercase tracking-[0.12em] text-ink/70">
          Loading your tickets...
        </section>
      </main>
    );
  }

  if (!isLoggedIn) {
    return <Navigate to="/" replace />;
  }

  return (
    <>
      <MetaData
        title="My Tickets"
        description="View your active, won, and lost Lucky Strike tickets and track your entries across campaigns."
        canonical="/my-tickets"
      />
      <main className="min-h-screen bg-white text-ink">
        <SiteHeader
        brand={
          <>
            Lucky<span className="text-red">Strike</span>
          </>
        }
      />

      <section className="mx-auto max-w-[1100px] px-2 py-3 sm:px-6 lg:px-8 lg:py-10">
        <div className="mb-3 rounded-[22px] border border-[#F3D9E4] bg-[#fff4d6] p-3 shadow-[0_12px_32px_rgba(255,45,120,0.10)] sm:mb-6 sm:p-6 sm:rounded-[28px]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-ink/60 sm:text-[0.7rem]">
                Account
              </p>
              <h1 className="font-display text-[1.9rem] tracking-[-0.05em] text-ink sm:text-4xl lg:text-5xl">
                My tickets
              </h1>
            </div>

            <button
              type="button"
              onClick={() => navigate("/campaigns")}
              className="inline-flex items-center justify-center rounded-full border border-[#F3D9E4] bg-[linear-gradient(135deg,#FF2D78,#FF7AB6)] px-3 py-1.5 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-white shadow-[0_12px_32px_rgba(255,45,120,0.10)] transition-transform hover:-translate-y-0.5 sm:px-4 sm:py-2 sm:text-[0.7rem]"
            >
              Browse draws
            </button>
          </div>
        </div>

        <div className="mb-4 flex flex-wrap gap-2 sm:mb-6">
          {filterOptions.map((option) => {
            const isActive = option.key === selectedStatus;

            return (
              <button
                key={option.key}
                type="button"
                onClick={() => setSelectedStatus(option.key)}
                className={`rounded-full border px-2.5 py-1.5 text-[0.58rem] font-bold uppercase tracking-[0.12em] transition-all sm:px-3 sm:py-2 sm:text-[0.68rem] ${
                  isActive
                    ? "border-[#F3D9E4] bg-[linear-gradient(135deg,#FF2D78,#FF7AB6)] text-white shadow-[0_12px_32px_rgba(255,45,120,0.10)]"
                    : "border-[#F3D9E4] bg-white text-ink shadow-[0_12px_32px_rgba(255,45,120,0.10)]"
                }`}
              >
                {option.label} ({counts[option.key]})
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="rounded-[22px] border border-[#F3D9E4] bg-white p-8 text-center font-bold uppercase tracking-[0.12em] text-ink/60 shadow-[0_12px_32px_rgba(255,45,120,0.10)]">
            Loading your tickets...
          </div>
        ) : groupedTickets.length === 0 ? (
          <div className="rounded-[18px] border border-[#F3D9E4] bg-white p-5 text-center shadow-[0_12px_32px_rgba(255,45,120,0.10)] sm:rounded-[22px] sm:p-8">
            <p className="font-display text-xl tracking-[-0.04em] text-ink sm:text-2xl">
              No tickets found
            </p>
            <p className="mt-2 text-xs text-ink/70 sm:mt-3 sm:text-sm">
              Try another filter or buy tickets from an active draw.
            </p>
          </div>
        ) : (
          <div className="space-y-3 sm:space-y-5">
            {groupedTickets.map((group) => {
              const routeId = group.drawCode || group.drawId;

              return (
                <div
                  key={group.drawId}
                  className="real-ticket p-3 sm:p-5"
                >
                  <div className="ticket-stub -mx-3 -mt-3 mb-4 flex items-center gap-3 px-4 py-2 sm:-mx-5 sm:-mt-5"><span className="text-[0.62rem] font-bold uppercase tracking-[0.2em]">Admit one</span><div className="barcode h-6 flex-1" aria-hidden="true" /><span className="stub-code text-[0.58rem] font-bold uppercase">{group.drawCode}</span></div><div className="mb-3 flex flex-col gap-2 pb-2 sm:mb-4 sm:flex-row sm:items-center sm:justify-between sm:pb-3">
                    <Link
                      to={`/${routeId}`}
                      className="group flex-1 rounded-[14px] transition-colors focus:outline-none focus:ring-2 focus:ring-[#FF2D78]/40"
                    >
                      <div className="flex flex-col gap-1">
                        <p className="text-[0.58rem] font-bold uppercase tracking-[0.12em] text-ink/60 sm:text-[0.68rem]">
                          Draw: {group.drawCode}
                        </p>
                        <h2 className="mt-1 font-display text-[1.2rem] tracking-[-0.05em] text-ink underline-offset-4 transition-colors group-hover:text-red group-hover:underline sm:text-[1.6rem] lg:text-[2.1rem]">
                          {group.title}
                        </h2>
                      </div>
                    </Link>

                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[0.52rem] font-bold uppercase tracking-[0.12em] sm:px-2.5 sm:py-1 sm:text-[0.62rem] ${getDrawStatusClasses(
                          group.drawStatus,
                        )}`}
                      >
                        {group.drawStatus}
                      </span>
                      <span className="rounded-full border border-[#F3D9E4] bg-white px-2 py-0.5 text-[0.52rem] font-bold uppercase tracking-[0.12em] text-ink sm:px-2.5 sm:py-1 sm:text-[0.62rem]">
                        {group.tickets.length} ticket
                        {group.tickets.length > 1 ? "s" : ""}
                      </span>
                      <Link
                        to={`/${routeId}`}
                        className="inline-flex items-center justify-center rounded-full border border-[#F3D9E4] bg-[linear-gradient(135deg,#FF2D78,#FF7AB6)] px-2 py-1 text-[0.52rem] font-bold uppercase tracking-[0.12em] text-white shadow-[0_12px_32px_rgba(255,45,120,0.10)] transition-transform hover:-translate-y-0.5 sm:px-2.5 sm:py-1.5 sm:text-[0.62rem]"
                      >
                        View draw
                      </Link>
                    </div>
                  </div>

                  <div className="mb-3 grid gap-1.5 text-[0.7rem] text-ink/80 sm:mb-4 sm:grid-cols-3 sm:gap-2 sm:text-sm">
                    <div className="rounded-[10px] border-[1px] border-[#F3D9E4] bg-white/80 p-2 sm:rounded-[12px] sm:p-2.5">
                      <div className="text-[0.52rem] font-bold uppercase tracking-[0.12em] text-ink/60 sm:text-[0.62rem]">
                        Prize
                      </div>
                      <div className="mt-1 font-bold text-ink">
                        {group.prizeTitle} · {formatPrize(group.prizeAmount)}
                      </div>
                    </div>

                    <div className="rounded-[10px] border-[1px] border-[#F3D9E4] bg-white/80 p-2 sm:rounded-[12px] sm:p-2.5">
                      <div className="text-[0.52rem] font-bold uppercase tracking-[0.12em] text-ink/60 sm:text-[0.62rem]">
                        Draw time
                      </div>
                      <div className="mt-1 font-bold text-ink">
                        {formatDate(group.drawAt)}
                      </div>
                    </div>

                    <div className="rounded-[10px] border-[1px] border-[#F3D9E4] bg-white/80 p-2 sm:rounded-[12px] sm:p-2.5">
                      <div className="text-[0.52rem] font-bold uppercase tracking-[0.12em] text-ink/60 sm:text-[0.62rem]">
                        Closes
                      </div>
                      <div className="mt-1 font-bold text-ink">
                        {formatDate(group.expiresAt)}
                      </div>
                    </div>
                  </div>

                  <div className="max-h-[420px] overflow-y-auto rounded-[14px] border border-[#F3D9E4] bg-[#FFF9FB] p-1.5 sm:rounded-[18px] sm:p-2">
                    <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                      {group.tickets.map((ticket) => (
                        <div
                          key={ticket.id}
                          className={`relative overflow-hidden rounded-[16px] border border-[#F3D9E4] p-2.5 shadow-[0_12px_32px_rgba(255,45,120,0.10)] before:absolute before:left-[-8px] before:top-1/2 before:h-5 before:w-5 before:-translate-y-1/2 before:rounded-full before:border before:border-[#F3D9E4] before:bg-[#FFF9FB] after:absolute after:right-[-8px] after:top-1/2 after:h-5 after:w-5 after:-translate-y-1/2 after:rounded-full after:border after:border-[#F3D9E4] after:bg-[#FFF9FB] sm:rounded-[18px] sm:p-3 ${getTicketCardTheme(
                            ticket.ticketStatus,
                          )}`}
                        >
                          <div className="relative z-10 flex items-start justify-between gap-2">
                            <div>
                              <p className="text-[0.52rem] font-bold uppercase tracking-[0.12em] text-ink/60 sm:text-[0.62rem]">
                                Ticket
                              </p>
                              <p className="mt-1 font-display text-lg tracking-[-0.04em] text-ink sm:text-xl">
                                {ticket.ticketCode}
                              </p>
                            </div>

                            <span
                              className={`inline-flex items-center rounded-full border px-1.5 py-0.5 text-[0.48rem] font-bold uppercase tracking-[0.12em] sm:px-2 sm:py-1 sm:text-[0.56rem] ${getTicketStatusClasses(
                                ticket.ticketStatus,
                              )}`}
                            >
                              {ticket.ticketStatus}
                            </span>
                          </div>

                          <div className="relative z-10 mt-2 space-y-1 border-t border-dashed border-[#F3D9E4] pt-2 text-[0.62rem] text-ink/75 sm:mt-3 sm:text-[0.72rem]">
                            <p>Price: {ticket.draw.ticketPrice}</p>
                            <p>Purchased: {formatDate(ticket.createdAt)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
      </main>
    </>
  );
}

export default MyTicketsPage;
