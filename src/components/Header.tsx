import { Bell, Package, ShoppingCart, User } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { ReactNode, useMemo } from "react";
import { getCartItems, getCurrentCustomer, getShipments } from "@/lib/inMemoryStore";

interface HeaderProps {
  userRole?: "customer" | "seller" | "admin" | null;
  userName?: string;
  customerCIN?: string;
  onLogout?: () => void;
  tabs?: ReactNode;
}

export const Header = ({ userRole, userName, customerCIN, onLogout, tabs }: HeaderProps) => {
  const location = useLocation();

  // Basic pending actions for customers
  const pendingSummary = useMemo(() => {
    if (userRole !== "customer") return null;

    const customer = getCurrentCustomer();
    const cart = getCartItems();
    const shipments = getShipments();

    const verificationPending = !customer?.tier || customer.tier === "normal";
    const cartPending = cart.items.length;
    const paymentVerificationPending = shipments.filter(
      (s) => s.paymentStatus === "Pending Finance Verification",
    ).length;

    const otherPending =
      shipments.filter((s) => s.status === "New" || s.status === "Processing").length -
      paymentVerificationPending;

    const totalBadges =
      (verificationPending ? 1 : 0) +
      (cartPending > 0 ? 1 : 0) +
      (paymentVerificationPending > 0 ? 1 : 0) +
      (otherPending > 0 ? 1 : 0);

    return {
      verificationPending,
      cartPending,
      paymentVerificationPending,
      otherPending,
      totalBadges,
    };
  }, [userRole, location.pathname]);
  
  const getDashboardLink = () => {
    if (userRole === "customer") return "/customer/dashboard";
    if (userRole === "seller") return "/seller/dashboard";
    if (userRole === "admin") return "/admin/dashboard";
    return "/";
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl shrink-0">
            <Package className="h-6 w-6 text-primary" />
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              iMarket
            </span>
          </Link>

          {tabs && (
            <div className="flex items-center">
              {tabs}
            </div>
          )}
        </div>

        <nav className="flex items-center gap-4 shrink-0">
          {!userRole ? (
            <>
              <Button variant="ghost" asChild>
                <Link to="/customer/login">Customer Login</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/seller/login">Seller Login</Link>
              </Button>
              <Button variant="default" asChild>
                <Link to="/admin/login">Admin</Link>
              </Button>
            </>
          ) : (
            <>
              {userRole === "customer" && (
                <>
                  {customerCIN && (
                    <Badge 
                      variant="secondary" 
                      className="hidden md:inline bg-primary/10 text-primary border-primary/30"
                    >
                      CIN: {customerCIN}
                    </Badge>
                  )}
                  {pendingSummary && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="relative">
                          <Bell className="h-5 w-5" />
                          {pendingSummary.totalBadges > 0 && (
                            <span className="absolute -top-1 -right-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-white">
                              {pendingSummary.totalBadges}
                            </span>
                          )}
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-64 bg-popover">
                        <DropdownMenuItem disabled className="text-xs font-semibold">
                          Pending actions
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {pendingSummary.verificationPending && (
                          <DropdownMenuItem className="text-xs">
                            Verification pending for your profile
                          </DropdownMenuItem>
                        )}
                        {pendingSummary.cartPending > 0 && (
                          <DropdownMenuItem
                            className="text-xs"
                            asChild
                          >
                            <Link to="/customer/cart">
                              Cart pending items ({pendingSummary.cartPending})
                            </Link>
                          </DropdownMenuItem>
                        )}
                        {pendingSummary.paymentVerificationPending > 0 && (
                          <DropdownMenuItem
                            className="text-xs"
                            asChild
                          >
                            <Link to="/customer/shipments">
                              Payment verification pending ({pendingSummary.paymentVerificationPending})
                            </Link>
                          </DropdownMenuItem>
                        )}
                        {pendingSummary.otherPending > 0 && (
                          <DropdownMenuItem
                            className="text-xs"
                            asChild
                          >
                            <Link to="/customer/shipments">
                              Other pending activities ({pendingSummary.otherPending})
                            </Link>
                          </DropdownMenuItem>
                        )}
                        {pendingSummary.totalBadges === 0 && (
                          <DropdownMenuItem className="text-xs text-muted-foreground">
                            No pending activities right now.
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                  <Button variant="ghost" size="icon" asChild>
                    <Link to="/customer/cart">
                      <ShoppingCart className="h-5 w-5" />
                    </Link>
                  </Button>
                </>
              )}
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    <span className="hidden md:inline">{userName || "User"}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48 bg-popover">
                  <DropdownMenuItem asChild>
                    <Link to={getDashboardLink()}>Dashboard</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to={`/${userRole}/profile`}>Profile Settings</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onClick={onLogout}
                    className="text-destructive"
                  >
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};
