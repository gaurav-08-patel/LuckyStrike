import { Navigate, useNavigate, useParams } from "react-router-dom";
import AccountLayout from "../components/AccountLayout";
import MetaData from "../components/MetaData";
import AdminOverviewTab from "../components/AdminOverviewTab";
import AdminSupportTab from "../components/AdminSupportTab";
import AdminWithdrawalsTab from "../components/AdminWithdrawalsTab";
import ActivityTab from "../components/ActivityTab";
import BankAccountsTab from "../components/BankAccountsTab";
import DrawsTab from "../components/DrawsTab";
import ProfileTab from "../components/ProfileTab";
import SupportTab from "../components/SupportTab";
import UsersTab from "../components/UsersTab";
import WithdrawalsTab from "../components/WithdrawalsTab";
import { useAuth } from "../context/AuthContext";

type AccountPageProps = {
  role: "user" | "admin";
};

function AccountPage({ role }: AccountPageProps) {
  const { tab } = useParams();
  const navigate = useNavigate();
  const { user, isAuthReady } = useAuth();

  if (!isAuthReady) {
    return null;
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  const isActualAdmin = user.isAdmin === true;
  const effectiveRole = role === "admin" && isActualAdmin ? "admin" : "user";

  if (role === "admin" && !isActualAdmin) {
    return <Navigate to="/user/profile" replace />;
  }

  const userTabs = [
    { key: "profile", label: "Profile", link: "/user/profile" },
    { key: "bank-accounts", label: "Bank Accounts", link: "/user/bank-accounts" },
    { key: "withdrawls", label: "Withdrawals", link: "/user/withdrawls" },
    { key: "tickets", label: "Tickets", link: "/my-tickets" },
    { key: "activity", label: "Activity", link: "/user/activity" },
    { key: "support", label: "Support", link: "/user/support" },
  ];

  const adminTabs = [
    { key: "overview", label: "Overview", link: "/admin/overview" },
    { key: "draws", label: "Draws", link: "/admin/draws" },
    { key: "users", label: "Users", link: "/admin/users" },
    { key: "withdrawals", label: "Withdrawals", link: "/admin/withdrawals" },
    { key: "support-requests", label: "Support", link: "/admin/support-requests" },
    { key: "payments", label: "Payments", link: "/admin/payments" },
    { key: "settings", label: "Settings", link: "/admin/settings" },
  ];

  const tabs = effectiveRole === "admin" ? adminTabs : userTabs;
  const fallbackTab = tabs[0].key;
  const isKnownTab = Boolean(tab && tabs.some((item) => item.key === tab));

  const redirectPath =
    effectiveRole === "admin" ? "/admin/overview" : "/user/profile";

  if (tab && !isKnownTab) {
    return <Navigate to={redirectPath} replace />;
  }

  const currentTab = tab ?? fallbackTab;

  const sidebar = (
    <nav className="space-y-2">
      {tabs.map((item) => (
        <button
          key={item.key}
          type="button"
          onClick={() => navigate(item.link)}
          className={`flex w-full items-center justify-between rounded-[14px] border px-3 py-3 text-left text-sm font-bold uppercase tracking-[0.08em] transition-all ${
            currentTab === item.key
              ? "border-[#F3D9E4] bg-[linear-gradient(135deg,#FF2D78,#FF7AB6)] text-white shadow-[0_12px_32px_rgba(255,45,120,0.10)]"
              : "border-[#F3D9E4] bg-white text-ink shadow-[0_12px_32px_rgba(255,45,120,0.10)]"
          }`}
        >
          <span>{item.label}</span>
          <span>{">"}</span>
        </button>
      ))}
    </nav>
  );

  const renderTabContent = () => {
    if (role === "admin" && isActualAdmin) {
      switch (currentTab) {
        case "overview":
          return <AdminOverviewTab />;
        case "draws":
          return <DrawsTab />;
        case "users":
          return <UsersTab />;
        case "withdrawals":
          return <AdminWithdrawalsTab />;
        case "support-requests":
          return <AdminSupportTab />;
        case "payments":
          return (
            <div className="rounded-[24px] border border-[#F3D9E4] bg-[#FFD6E8] p-6 shadow-[0_12px_32px_rgba(255,45,120,0.10)]">
              <h2 className="font-display text-[2rem] leading-none tracking-[-0.05em] text-ink">
                Payments
              </h2>
              <p className="mt-3 text-sm text-ink/70">
                Track wallet transactions, settlements, and payout activity.
              </p>
            </div>
          );
        case "settings":
          return (
            <div className="rounded-[24px] border border-[#F3D9E4] bg-[#FFFFFF] p-6 shadow-[0_12px_32px_rgba(255,45,120,0.10)]">
              <h2 className="font-display text-[2rem] leading-none tracking-[-0.05em] text-ink">
                Settings
              </h2>
              <p className="mt-3 text-sm text-ink/70">
                Configure store preferences, permissions, and operational
                defaults.
              </p>
            </div>
          );
        default:
          return null;
      }
    }

    switch (currentTab) {
      case "profile":
        return <ProfileTab />;
      case "bank-accounts":
        return <BankAccountsTab />;
      case "withdrawls":
      case "withdrawals":
        return <WithdrawalsTab />;
      case "activity":
        return <ActivityTab />;
      case "support":
        return <SupportTab />;
      default:
        return null;
    }
  };

  const headerTitle = role === "admin" && isActualAdmin ? "Admin" : "User";
  const headerSubtitle =
    effectiveRole === "admin" ? "Admin account" : "My account";

  const accountMeta =
    effectiveRole === "admin"
      ? {
          title:
            currentTab === "overview"
              ? "Admin Overview"
              : currentTab === "draws"
                ? "Manage Draws"
                : currentTab === "users"
                  ? "Manage Users"
                  : currentTab === "withdrawals"
                    ? "Withdrawal Reviews"
                    : currentTab === "support-requests"
                      ? "Support Requests"
                      : currentTab === "payments"
                        ? "Payments"
                        : "Admin Settings",
          description:
            effectiveRole === "admin"
              ? "Manage giveaways, users, withdrawals, and account activity from the Lucky Strike admin dashboard."
              : "Review and update your Lucky Strike account details and activity.",
          canonical: `/admin/${currentTab}`,
        }
      : {
          title:
            currentTab === "profile"
              ? "My Profile"
              : currentTab === "bank-accounts"
                ? "Bank Accounts"
                : currentTab === "withdrawls"
                  ? "Withdrawal Requests"
                  : currentTab === "tickets"
                    ? "My Tickets"
                    : currentTab === "activity"
                      ? "My Activity"
                      : "Support",
          description:
            "Manage your Lucky Strike profile, saved bank accounts, withdrawals, and support requests.",
          canonical: `/user/${currentTab}`,
        };

  return (
    <>
      <MetaData
        title={accountMeta.title}
        description={accountMeta.description}
        canonical={accountMeta.canonical}
      />
      <AccountLayout
        title={headerTitle}
        subtitle={headerSubtitle}
        sidebar={sidebar}
      >
        {renderTabContent()}
      </AccountLayout>
    </>
  );
}

export default AccountPage;
