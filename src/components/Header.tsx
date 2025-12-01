import { Package, ShoppingCart, User } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { ReactNode } from "react";

interface HeaderProps {
  userRole?: "customer" | "seller" | "admin" | null;
  userName?: string;
  onLogout?: () => void;
  tabs?: ReactNode;
}

export const Header = ({ userRole, userName, onLogout, tabs }: HeaderProps) => {
  const location = useLocation();
  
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
                <Button variant="ghost" size="icon" asChild>
                  <Link to="/customer/cart">
                    <ShoppingCart className="h-5 w-5" />
                  </Link>
                </Button>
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
