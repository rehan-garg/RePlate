import { useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Bell,
  ChefHat,
  Building2,
  Bike,
  ShieldCheck,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  PlusCircle,
  Settings,
  Trophy,
  UserCircle2,
  CheckCheck,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";
import { DASHBOARD_ROUTE, ROLES } from "@/constants";
import { cn } from "@/lib/utils";
import { QuickActionsMenu } from "@/components/common/QuickActionsMenu";
import { initials } from "@/utils/format";
import { notificationStore } from "@/services/notificationStore";
const ROLE_ICON = {
  restaurant: <ChefHat className="h-4 w-4" />,
  ngo: <Building2 className="h-4 w-4" />,
  volunteer: <Bike className="h-4 w-4" />,
  admin: <ShieldCheck className="h-4 w-4" />,
};
function navForRole(role) {
  const base = [
    { to: DASHBOARD_ROUTE[role], label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
  ];
  if (role === "restaurant") {
    base.push({
      to: "/dashboard/donations/new",
      label: "New donation",
      icon: <PlusCircle className="h-4 w-4" />,
    });
  }
  base.push(
    { to: "/dashboard/analytics", label: "Analytics", icon: <BarChart3 className="h-4 w-4" /> },
    { to: "/dashboard/leaderboard", label: "Leaderboard", icon: <Trophy className="h-4 w-4" /> },
    { to: "/dashboard/profile", label: "Profile", icon: <UserCircle2 className="h-4 w-4" /> },
    { to: "/dashboard/settings", label: "Settings", icon: <Settings className="h-4 w-4" /> },
  );
  return base;
}
export function DashboardLayout() {
  const { user, logout, switchRole, hydrated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!user) return;
    const load = () => {
      setNotifications(notificationStore.getForUser(user.id));
    };
    load();
    const unsub = notificationStore.subscribe(load);
    return unsub;
  }, [user]);

  useEffect(() => {
    if (hydrated && !user) navigate("/auth?mode=login");
  }, [hydrated, user, navigate]);

  if (!user) return null;
  const nav = navForRole(user.role);
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-background">
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-sidebar-border bg-sidebar lg:flex lg:flex-col">
          <div className="flex h-16 items-center px-6">
            <Link to="/">
              <Logo />
            </Link>
          </div>
          <nav className="flex-1 space-y-1 px-3 py-4">
            <div className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Workspace
            </div>
            {nav.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
                  )}
                >
                  {item.icon}
                  {item.label}
                </Link>
              );
            })}
            <button
              onClick={() => {
                logout();
                navigate("/");
              }}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </nav>
          <div className="border-t border-sidebar-border p-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-sidebar-accent/50">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary text-primary-foreground text-xs font-bold">
                      {initials(user.name || user.email)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{user.name}</div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground capitalize">
                      {ROLE_ICON[user.role]} {user.role}
                    </div>
                  </div>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                <DropdownMenuLabel>Switch role (demo)</DropdownMenuLabel>
                {ROLES.map((r) => (
                  <DropdownMenuItem
                    key={r.value}
                    onClick={() => {
                      switchRole(r.value);
                      navigate(DASHBOARD_ROUTE[r.value]);
                    }}
                  >
                    <span className="mr-2">{ROLE_ICON[r.value]}</span>
                    {r.label}
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                  onClick={() => {
                    logout();
                    navigate("/");
                  }}
                >
                  <LogOut className="mr-2 h-4 w-4" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </aside>

        {/* Main */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border/60 bg-background/80 px-4 backdrop-blur-lg sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 lg:hidden">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="lg:hidden">
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">Toggle navigation</span>
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-72 p-0">
                  <SheetHeader className="border-b p-6">
                    <SheetTitle>
                      <Logo />
                    </SheetTitle>
                  </SheetHeader>
                  <div className="flex flex-col h-[calc(100vh-80px)] justify-between p-4">
                    <nav className="space-y-1">
                      {nav.map((item) => (
                        <Link
                          key={item.to}
                          to={item.to}
                          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-accent"
                        >
                          {item.icon}
                          {item.label}
                        </Link>
                      ))}
                    </nav>
                    <div className="border-t pt-4 space-y-2">
                      <div className="flex items-center gap-3 px-3 py-2">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-primary text-primary-foreground text-xs font-bold">
                            {initials(user.name || user.email)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-medium">{user.name}</div>
                          <div className="text-xs text-muted-foreground capitalize">
                            {user.role}
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="destructive"
                        className="w-full justify-start"
                        onClick={() => {
                          logout();
                          navigate("/");
                        }}
                      >
                        <LogOut className="mr-2 h-4 w-4" /> Sign out
                      </Button>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
              <Link to="/">
                <Logo />
              </Link>
            </div>
            <div className="hidden text-sm text-muted-foreground lg:block">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" /> Bengaluru network
              </span>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <ThemeToggle />

              {/* Notifications Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="relative">
                    <Bell className="h-4 w-4" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
                        {unreadCount}
                      </span>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80 p-0">
                  <div className="flex items-center justify-between border-b px-4 py-3">
                    <div className="font-semibold text-sm">Notifications</div>
                    {unreadCount > 0 && (
                      <button
                        onClick={() => notificationStore.markAllRead(user.id)}
                        className="flex items-center gap-1 text-xs text-primary hover:underline"
                      >
                        <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-xs text-muted-foreground">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.slice(0, 10).map((n) => (
                        <div
                          key={n.id}
                          onClick={() => notificationStore.markRead(n.id)}
                          className={cn(
                            "cursor-pointer p-3.5 transition-colors hover:bg-accent/50",
                            !n.read && "bg-primary/5 font-medium",
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold">{n.title}</span>
                            <span className="text-[10px] text-muted-foreground">
                              {new Date(n.createdAt).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-muted-foreground leading-snug">
                            {n.message}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>

              {user.role === "restaurant" && (
                <Button size="sm" asChild className="hidden sm:inline-flex">
                  <Link to="/dashboard/donations/new">
                    <PlusCircle className="mr-1.5 h-4 w-4" />
                    New donation
                  </Link>
                </Button>
              )}

              {/* User Avatar Dropdown in Header */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="gap-2 px-2">
                    <Avatar className="h-7 w-7">
                      <AvatarFallback className="bg-primary text-primary-foreground text-xs font-bold">
                        {initials(user.name || user.email)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden md:inline-block text-xs font-medium max-w-[100px] truncate">
                      {user.name}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{user.name}</p>
                      <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate("/dashboard/profile")}>
                    <UserCircle2 className="mr-2 h-4 w-4" /> Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate("/dashboard/settings")}>
                    <Settings className="mr-2 h-4 w-4" /> Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                    onClick={() => {
                      logout();
                      navigate("/");
                    }}
                  >
                    <LogOut className="mr-2 h-4 w-4" /> Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Direct Header Logout Button */}
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 text-xs text-destructive hover:bg-destructive hover:text-destructive-foreground border-destructive/30"
                onClick={() => {
                  logout();
                  navigate("/");
                }}
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </header>
          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <Outlet />
          </main>
          <QuickActionsMenu />
        </div>
      </div>
    </div>
  );
}
