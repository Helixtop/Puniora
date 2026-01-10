import { useState, useEffect } from "react";
import { Menu, X, ShoppingBag, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { totalItems, openCart } = useCart();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { label: "Collection", href: "/#collection" },
    { label: "Track Order", href: "/track" },
    { label: "About", href: "/#about" },
    { label: "Contact", href: "/#contact" },
    { label: "Policies", href: "/privacy-policy" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled
          ? "glass shadow-sm py-2"
          : "bg-transparent py-4"
      }`}
    >
      <div className="container mx-auto px-6">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <a href="/" className="flex flex-col items-start group">
            <span className="font-heading text-2xl md:text-3xl tracking-wide text-foreground group-hover:text-gold transition-colors duration-300">
              Puniora
              <sup className="text-[10px] ml-0.5">™</sup>
            </span>
            <span className="text-[8px] md:text-[10px] tracking-[0.3em] uppercase text-muted-foreground -mt-1 group-hover:tracking-[0.4em] transition-all duration-500">
              Luxury in every breath
            </span>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-10">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-xs uppercase tracking-[0.2em] text-foreground/80 hover:text-gold transition-colors duration-300 relative group"
              >
                {link.label}
                <span className="absolute -bottom-1 left-0 w-0 h-px bg-gold transition-all duration-300 group-hover:w-full"></span>
              </a>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center space-x-2 md:space-x-4">
            <Button
              variant="ghost"
              size="icon"
              className="relative hover:text-gold transition-colors"
              onClick={openCart}
            >
              <ShoppingBag className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute top-0 right-0 bg-gold text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-scale-in">
                  {totalItems}
                </span>
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden hover:text-gold transition-colors"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu className="h-6 w-6" />
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-background/98 backdrop-blur-xl z-[60] md:hidden animate-fade-in flex flex-col">
          <div className="container mx-auto px-6 py-8 flex flex-col h-full">
            <div className="flex justify-between items-center mb-16">
              <span className="font-heading text-2xl tracking-wide">
                Puniora<sup className="text-[10px] ml-0.5">™</sup>
              </span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMobileMenuOpen(false)}
                className="hover:rotate-90 transition-transform duration-300"
              >
                <X className="h-8 w-8 text-gold" />
              </Button>
            </div>
            <nav className="flex flex-col space-y-8 flex-1">
              {navLinks.map((link, i) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="text-4xl font-heading tracking-widest text-foreground hover:text-gold transition-all duration-300 group flex items-center gap-4"
                  style={{ animationDelay: `${i * 100}ms` }}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <span className="text-xs font-sans text-gold opacity-50">0{i + 1}</span>
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="mt-auto py-8 border-t border-border">
                <p className="text-[10px] tracking-[0.3em] uppercase text-muted-foreground mb-4">Admin Access</p>
                <a href="/admin-login" onClick={() => setIsMobileMenuOpen(false)}>
                  <Button variant="luxuryOutline" className="w-full justify-between group">
                    Admin Panel
                    <User className="h-4 w-4 group-hover:text-gold" />
                  </Button>
                </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
