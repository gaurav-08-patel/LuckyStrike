import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { toast } from "./ui/Toast";

type BankAccount = {
  id: number;
  accountHolderName: string;
  bankName: string;
  accountNumber: string;
  branchName?: string | null;
  ifscCode?: string | null;
  swiftCode?: string | null;
  iban?: string | null;
  isDefault?: boolean;
};

type WithdrawalRequest = {
  id: number;
  amount: number;
  currency: string;
  status: string;
  requestNote: string | null;
  rejectionReason?: string | null;
  adminNote?: string | null;
  createdAt: string | Date | null;
  updatedAt?: string | Date | null;
  bankAccount: {
    accountHolderName: string | null;
    bankName: string | null;
    accountNumber: string | null;
    ifscCode?: string | null;
  };
};

type WithdrawalForm = {
  bankAccountId: string;
  amount: string;
  note: string;
};

const initialForm: WithdrawalForm = {
  bankAccountId: "",
  amount: "",
  note: "",
};

const getStatusClasses = (status: string) => {
  switch (status?.toLowerCase()) {
    case "pending":
      return "bg-[#fff4c7] text-[#8a5a00] border border-[#f1d671]";
    case "approved":
      return "bg-[#dff8eb] text-[#0b7a4b] border border-[#9dddb2]";
    case "rejected":
      return "bg-[#ffe6e6] text-[#9d1f1f] border border-[#f1b2b2]";
    case "paid":
      return "bg-[#e5edff] text-[#1A1A1E] border border-[#adc1ff]";
    default:
      return "bg-[#f3f4f6] text-[#444] border border-[#d1d5db]";
  }
};

export default function WithdrawalsTab() {
  const { user } = useAuth();
  const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [requests, setRequests] = useState<WithdrawalRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMoreRequests, setHasMoreRequests] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<WithdrawalForm>(initialForm);
  const [error, setError] = useState<string | null>(null);

  const token = useMemo(() => localStorage.getItem("luckyStrikeToken"), []);

  const fetchBankAccounts = async () => {
    if (!user?.id) {
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/withdrawals/bank-accounts`,
        {
          headers: {
            Authorization: token ? `Bearer ${token}` : "",
          },
        },
      );

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body?.message || "Failed to load bank accounts.");
      }

      const data = await response.json();
      setBankAccounts(
        Array.isArray(data?.bankAccounts) ? data.bankAccounts : [],
      );
    } catch (err: any) {
      setError(err?.message || "Unable to load your saved bank accounts.");
    }
  };

  const fetchRequests = async (nextOffset = 0, append = false) => {
    if (!user?.id) {
      return;
    }

    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/withdrawals/my-requests?limit=5&offset=${nextOffset}`,
        {
          headers: {
            Authorization: token ? `Bearer ${token}` : "",
          },
        },
      );

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body?.message || "Failed to load withdrawal history.");
      }

      const data = await response.json();
      const nextRequests = Array.isArray(data?.requests) ? data.requests : [];
      setRequests((current) => (append ? [...current, ...nextRequests] : nextRequests));
      setHasMoreRequests(Boolean(data?.hasMore));
    } catch (err: any) {
      setError(err?.message || "Unable to load withdrawal history.");
    } finally {
      if (append) {
        setLoadingMore(false);
      } else {
        setLoading(false);
      }
    }
  };


  const loadData = async () => {
    await Promise.all([fetchBankAccounts(), fetchRequests(0, false)]);
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const handleSubmit = async () => {
    if (!user?.id) {
      setError("You must be logged in to submit a withdrawal request.");
      return;
    }

    const bankAccountId = Number(form.bankAccountId);
    const amount = Number(form.amount);

    if (!Number.isInteger(bankAccountId) || bankAccountId <= 0) {
      setError("Please choose a saved bank account.");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Withdrawal amount must be greater than 0.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/withdrawals/request`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify({
          bankAccountId,
          amount,
          note: form.note.trim() || undefined,
        }),
      });

      const responseBody = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          responseBody?.message || "Unable to submit withdrawal request.",
        );
      }

      toast.success(
        "Withdrawal request submitted",
        "Your withdrawal request has been created.",
      );
      setForm(initialForm);
      await loadData();
    } catch (err: any) {
      setError(err?.message || "Unable to submit withdrawal request.");
    } finally {
      setSubmitting(false);
    }
  };

  const selectedBankAccount = bankAccounts.find(
    (account) => String(account.id) === form.bankAccountId,
  );

  return (
    <div className="max-w-full space-y-6 overflow-hidden rounded-[24px] border border-[#FFE7F0] bg-white p-4 shadow-[0_10px_30px_rgba(255,45,120,0.08)] sm:p-6">
      <div className="flex flex-col gap-2">
        <h2 className="font-display text-[1.7rem] font-bold text-[#1A1A1E] sm:text-[2rem]">
          Withdrawals
        </h2>
        <p className="text-sm text-ink/70">
          Choose one of your saved accounts and submit a withdrawal request.
        </p>
      </div>

      <div className="grid gap-4 xl:grid-cols-[0.95fr_1.4fr] xl:gap-6">
        <div className="min-w-0 rounded-[20px] border border-[#FFE7F0] bg-white p-4 shadow-[0_8px_18px_rgba(255,45,120,0.06)] sm:p-5">
          <h3 className="mb-4 font-display text-[1.3rem] font-bold text-[#1A1A1E] sm:text-[1.5rem]">
            New withdrawal
          </h3>

          {error ? (
            <div className="mb-4 rounded-xl border border-red-400 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          {bankAccounts.length === 0 ? (
            <div className="rounded-[18px] border border-dashed border-[#F3D9E4] bg-[#FFFFFF] p-4 text-sm text-ink/70">
              No saved bank accounts yet. Add one in the Bank Accounts tab
              first.
            </div>
          ) : (
            <div className="space-y-4">
              <label className="block space-y-2 text-[10px] font-bold uppercase tracking-[0.08em] text-[#1A1A1E] sm:text-xs">
                <span>Bank account</span>
                <select
                  value={form.bankAccountId}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      bankAccountId: event.target.value,
                    }))
                  }
                  className="mt-1 w-full rounded-md border border-[#F3D9E4] bg-[#FFFFFF] px-3 py-2.5 text-sm font-medium text-ink outline-none transition-all focus:border-[#F3D9E4] focus:ring-2 focus:ring-[#FF2D78]"
                >
                  <option value="">Select a saved account</option>
                  {bankAccounts.map((account) => (
                    <option key={account.id} value={account.id}>
                      {account.accountHolderName} • {account.bankName} •{" "}
                      {account.accountNumber}
                    </option>
                  ))}
                </select>
              </label>

              {selectedBankAccount ? (
                <div className="rounded-[18px] border border-[#FFE7F0] bg-[#FFFFFF] p-3 text-sm text-ink/70">
                  <div className="font-bold uppercase tracking-[0.06em] text-[#1A1A1E]">
                    {selectedBankAccount.accountHolderName}
                  </div>
                  <div>{selectedBankAccount.bankName}</div>
                  <div>{selectedBankAccount.accountNumber}</div>
                </div>
              ) : null}

              <label className="block space-y-2 text-[10px] font-bold uppercase tracking-[0.08em] text-[#1A1A1E] sm:text-xs">
                <span>Amount</span>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  value={form.amount}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      amount: event.target.value,
                    }))
                  }
                  placeholder="Enter amount"
                  className="mt-1 w-full rounded-md border border-[#F3D9E4] bg-[#FFFFFF] px-3 py-2.5 text-sm font-medium text-ink outline-none transition-all focus:border-[#F3D9E4] focus:ring-2 focus:ring-[#FF2D78]"
                />
              </label>

              <label className="block space-y-2 text-[10px] font-bold uppercase tracking-[0.08em] text-[#1A1A1E] sm:text-xs">
                <span>Note (optional)</span>
                <textarea
                  value={form.note}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      note: event.target.value,
                    }))
                  }
                  rows={4}
                  placeholder="Add an optional note for the admin"
                  className="mt-1 w-full rounded-md border border-[#F3D9E4] bg-[#FFFFFF] px-3 py-2.5 text-sm font-medium text-ink outline-none transition-all focus:border-[#F3D9E4] focus:ring-2 focus:ring-[#FF2D78]"
                />
              </label>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting || bankAccounts.length === 0}
                className="w-full rounded-[12px] bg-[linear-gradient(135deg,#FF2D78,#FF7AB6)] px-4 py-3 text-sm font-bold uppercase tracking-[0.08em] text-white shadow-sm disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Submitting..." : "Submit withdrawal request"}
              </button>
            </div>
          )}
        </div>

        <div className="min-w-0 rounded-[20px] border border-[#FFE7F0] bg-white p-4 shadow-[0_8px_18px_rgba(255,45,120,0.06)] sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="font-display text-[1.3rem] font-bold text-[#1A1A1E] sm:text-[1.5rem]">
              History
            </h3>
            <button
              type="button"
              onClick={loadData}
              className="rounded-md border border-[#F3D9E4] bg-[linear-gradient(135deg,#FF2D78,#FF7AB6)] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.08em] text-[#1A1A1E] sm:text-xs"
            >
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="text-sm text-ink/70">
              Loading withdrawal history...
            </div>
          ) : requests.length === 0 ? (
            <div className="rounded-[18px] border border-dashed border-[#F3D9E4] bg-[#FFFFFF] p-4 text-sm text-ink/70">
              No withdrawal requests yet.
            </div>
          ) : (
            <>
              <div className="block overflow-x-auto rounded-[18px] border border-[#FFE7F0] md:hidden">
                <div className="divide-y divide-[#FFE7F0] bg-white">
                  {requests.map((request) => (
                    <div key={request.id} className="p-3 text-sm text-ink/80">
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <div className="font-bold text-ink">#{request.id}</div>
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] ${getStatusClasses(request.status)}`}
                        >
                          {request.status}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="font-bold text-ink">
                          ₹{Number(request.amount).toFixed(2)}
                        </div>
                        <div className="text-xs text-ink/60">
                          {new Date(
                            request.createdAt ?? Date.now(),
                          ).toLocaleDateString()}
                        </div>
                        <div className="text-ink/75">
                          {request.bankAccount?.bankName || "-"}
                        </div>
                        <div className="text-xs text-ink/60">
                          {request.bankAccount?.accountNumber || "-"}
                        </div>
                      </div>

                      {request.status?.toLowerCase() === "rejected" &&
                      (request.rejectionReason || request.adminNote) ? (
                        <div className="mt-2 rounded-md border border-red-100 bg-red-50 p-2 text-[11px] text-red-700">
                          <span className="font-bold uppercase tracking-[0.06em]">
                            Reason:
                          </span>{" "}
                          {request.rejectionReason || request.adminNote}
                        </div>
                      ) : null}

                      {request.requestNote &&
                      request.status?.toLowerCase() !== "rejected" ? (
                        <div className="mt-2 text-xs text-ink/60">
                          {request.requestNote}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>

              <div className="hidden overflow-x-auto rounded-[18px] border border-[#FFE7F0] md:block">
                <table className="min-w-full divide-y divide-[#FFE7F0] text-left text-sm">
                  <thead className="bg-[#FFFFFF] text-[#1A1A1E]">
                    <tr>
                      <th className="px-3 py-3 font-bold uppercase tracking-[0.08em]">
                        ID
                      </th>
                      <th className="px-3 py-3 font-bold uppercase tracking-[0.08em]">
                        Amount
                      </th>
                      <th className="px-3 py-3 font-bold uppercase tracking-[0.08em]">
                        Bank
                      </th>
                      <th className="px-3 py-3 font-bold uppercase tracking-[0.08em]">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#FFE7F0] bg-white">
                    {requests.map((request) => (
                      <tr key={request.id} className="align-top">
                        <td className="px-3 py-3 font-bold text-ink">
                          #{request.id}
                        </td>
                        <td className="px-3 py-3 text-ink">
                          <div className="font-bold">
                            ₹{Number(request.amount).toFixed(2)}
                          </div>
                          <div className="text-xs text-ink/60">
                            {new Date(
                              request.createdAt ?? Date.now(),
                            ).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="px-3 py-3 text-ink/75">
                          <div className="font-medium">
                            {request.bankAccount?.bankName || "-"}
                          </div>
                          <div className="text-xs">
                            {request.bankAccount?.accountNumber || "-"}
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] ${getStatusClasses(request.status)}`}
                          >
                            {request.status}
                          </span>
                          {request.status?.toLowerCase() === "rejected" &&
                          (request.rejectionReason || request.adminNote) ? (
                            <div className="mt-2 max-w-[240px] rounded-md border border-red-100 bg-red-50 p-2 text-[11px] text-red-700">
                              <span className="font-bold uppercase tracking-[0.06em]">
                                Reason:
                              </span>{" "}
                              {request.rejectionReason || request.adminNote}
                            </div>
                          ) : null}
                          {request.requestNote &&
                          request.status?.toLowerCase() !== "rejected" ? (
                            <div className="mt-2 max-w-[220px] text-xs text-ink/60">
                              {request.requestNote}
                            </div>
                          ) : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {hasMoreRequests ? (
                <div className="mt-4 flex justify-center">
                  <button
                    type="button"
                    onClick={() => void fetchRequests(requests.length, true)}
                    disabled={loadingMore}
                    className="rounded-full border border-[#F3D9E4] bg-[linear-gradient(135deg,#FF2D78,#FF7AB6)] px-4 py-2 text-[10px] font-bold uppercase tracking-[0.08em] text-[#1A1A1E] transition hover:bg-[#FF2D78](135deg,#FF2D78,#FF7AB6)] disabled:cursor-not-allowed disabled:opacity-60 sm:text-xs"
                  >
                    {loadingMore ? "Loading..." : "Show more"}
                  </button>
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
