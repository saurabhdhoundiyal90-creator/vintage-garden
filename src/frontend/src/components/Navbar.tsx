import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatKarma } from "@/lib/utils";
import { Link, useNavigate } from "@tanstack/react-router";
import { LogIn, LogOut, PlusSquare, Search } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useMyProfile } from "../hooks/useBackend";

export default function Navbar() {
  const { isLoggedIn, login, logout } = useAuth();
  const { data: profile } = useMyProfile();
  const [searchValue, setSearchValue] = useState("");
  const navigate = useNavigate();

  const totalKarma = profile
    ? Number(profile.postKarma) + Number(profile.commentKarma)
    : 0;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchValue.trim()) {
      navigate({ to: "/communities", search: { q: searchValue.trim() } });
    }
  };

  return (
    <header
      className="sticky top-0 z-50 w-full bg-card border-b border-border shadow-sm"
      data-ocid="navbar"
    >
      <div className="max-w-6xl mx-auto px-4 h-12 flex items-center gap-4">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 flex-shrink-0"
          data-ocid="nav-logo"
        >
          <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-black text-sm leading-none">
              N
            </span>
          </div>
          <span className="font-bold text-foreground text-base tracking-tight hidden sm:block">
            Vintage Garden
          </span>
        </Link>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <Input
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search communities…"
              className="pl-8 h-8 text-sm bg-muted/40 border-border focus:bg-background"
              data-ocid="search-input"
            />
          </div>
        </form>

        {/* Right actions */}
        <div className="flex items-center gap-2 ml-auto flex-shrink-0">
          {isLoggedIn && (
            <>
              <Link to="/submit" data-ocid="nav-submit-btn">
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 text-xs gap-1.5"
                >
                  <PlusSquare className="w-3.5 h-3.5" />
                  <span className="hidden sm:block">New Post</span>
                </Button>
              </Link>
              <Link
                to="/communities"
                search={{ q: undefined }}
                data-ocid="nav-communities-btn"
              >
                <Button size="sm" variant="ghost" className="h-8 text-xs">
                  Communities
                </Button>
              </Link>
            </>
          )}

          {!isLoggedIn && (
            <Link
              to="/communities"
              search={{ q: undefined }}
              data-ocid="nav-communities-anon"
            >
              <Button size="sm" variant="ghost" className="h-8 text-xs">
                Explore
              </Button>
            </Link>
          )}

          {isLoggedIn ? (
            <div className="flex items-center gap-2">
              {profile && (
                <span
                  className="karma-badge text-[11px]"
                  data-ocid="karma-badge"
                >
                  {profile.username || "u/anon"}
                  {" · "}
                  <span className="font-bold">
                    {formatKarma(BigInt(totalKarma))}
                  </span>
                </span>
              )}
              <Button
                size="sm"
                variant="ghost"
                className="h-8 text-xs gap-1.5"
                onClick={logout}
                data-ocid="logout-btn"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:block">Log Out</span>
              </Button>
            </div>
          ) : (
            <Button
              size="sm"
              className="h-8 text-xs gap-1.5"
              onClick={login}
              data-ocid="login-btn"
            >
              <LogIn className="w-3.5 h-3.5" />
              Log In
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
