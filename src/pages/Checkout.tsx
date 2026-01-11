import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { MapPin, ArrowLeft, Loader2, ShieldCheck, CreditCard } from "lucide-react";
import { formatPrice } from "@/lib/products";
import { orderService, Address } from "@/lib/services/orderService";
import { toast } from "sonner";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const RazorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_your_key_here";

const Checkout = () => {
  const { items, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    state: "",
    district: "",
    place: "",
    houseAddress: "",
    landmark: ""
  });

  useEffect(() => {
    if (items.length === 0) {
      navigate("/");
    }
    
    // Load Razorpay script
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, [items, navigate]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }

    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          // Reverse geocoding using a public API (OpenStreetMap Nominatim)
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await response.json();
          
          if (data.address) {
            const addr = data.address;
            setFormData((prev) => ({
              ...prev,
              state: addr.state || "",
              district: addr.state_district || addr.city_district || "",
              place: addr.city || addr.town || addr.village || "",
              landmark: addr.suburb || addr.neighbourhood || ""
            }));
            toast.success("Location updated!");
          }
        } catch (error) {
          console.error("Reverse geocoding error:", error);
          toast.error("Failed to fetch address details");
        } finally {
          setGeoLoading(false);
        }
      },
      (error) => {
        console.error("Geolocation error:", error);
        toast.error("Permission denied or location unavailable");
        setGeoLoading(false);
      }
    );
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1. Create order in our database
      const orderData = {
        customer_name: formData.name,
        customer_mobile: formData.mobile,
        address_json: {
          state: formData.state,
          district: formData.district,
          place: formData.place,
          houseAddress: formData.houseAddress,
          landmark: formData.landmark
        },
        total_amount: totalPrice,
        payment_status: 'pending' as const,
        items: items.map(i => ({ 
          id: i.product.id, 
          name: i.product.name, 
          price: i.product.price, 
          quantity: i.quantity,
          image: i.product.images[0],
          size: i.product.size,
          note: i.product.selectedNote
        }))
      };

      const order = await orderService.createOrder(orderData);

      // 2. Open Razorpay Checkout
      const options = {
        key: RazorpayKey,
        amount: totalPrice * 100, // in paise
        currency: "INR",
        name: "Puniora Luxury Fragrances",
        description: `Order #${order.id.slice(0, 8)}`,
        image: "/favicon.png", // Replace with your logo
        handler: async function (response: any) {
          try {
            // Update order with payment ID and status
            await orderService.updatePaymentStatus(order.id, 'paid', response.razorpay_payment_id);
            
            // New: Cache order ID for tracking
            localStorage.setItem("puniora_last_order", order.id);
            
            toast.success("Payment successful!");
            clearCart();
            // In a real app, redirect to a success page
            navigate("/"); 
          } catch (err) {
            console.error("Status update error:", err);
            toast.error("Payment recorded, but failed to update status. Please contact support.");
          }
        },
        prefill: {
          name: formData.name,
          contact: formData.mobile,
        },
        theme: {
          color: "#D4AF37",
        },
        modal: {
          ondismiss: function() {
            setLoading(false);
          }
        }
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error("Order creation error:", error);
      toast.error("Failed to initiate order. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      
      <main className="flex-1 pt-32 pb-20">
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="flex items-center gap-4 mb-12 animate-fade-in">
             <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-full hover:bg-gold/10">
                <ArrowLeft className="h-5 w-5" />
             </Button>
             <h1 className="text-4xl md:text-5xl font-heading">Complete Your Order</h1>
          </div>

          <div className="grid lg:grid-cols-2 gap-16 items-start">
            {/* Left: Shipping Form */}
            <div className="space-y-10 animate-slide-up">
              <div className="glass p-8 rounded-3xl space-y-8 shadow-xl shadow-gold/5">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 bg-gold/10 rounded-xl flex items-center justify-center">
                    <MapPin className="h-5 w-5 text-gold" />
                  </div>
                  <h2 className="text-2xl font-heading">Shipping Details</h2>
                </div>

                <form id="checkout-form" onSubmit={handlePayment} className="space-y-6">
                   <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="name" className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground">Full Name</Label>
                        <Input id="name" required placeholder="John Doe" className="h-12 border-border/50 focus:border-gold rounded-xl italic" value={formData.name} onChange={handleInputChange} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="mobile" className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground">Mobile Number</Label>
                        <Input id="mobile" required type="tel" placeholder="+91 XXXX XXX XXX" className="h-12 border-border/50 focus:border-gold rounded-xl italic" value={formData.mobile} onChange={handleInputChange} />
                      </div>
                   </div>

                   <Separator className="bg-border/50" />

                   <div className="flex items-center justify-between">
                      <Label className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground">Full Delivery Address</Label>
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="sm" 
                        onClick={handleGetLocation}
                        disabled={geoLoading}
                        className="text-gold hover:text-gold hover:bg-gold/10 gap-2 h-8 px-3 rounded-full border border-gold/20"
                      >
                        {geoLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <MapPin className="h-3 w-3" />}
                        {geoLoading ? "Locating..." : "Use Current Location"}
                      </Button>
                   </div>

                   <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                         <Input id="state" required placeholder="State" className="h-12 border-border/50 focus:border-gold rounded-xl italic" value={formData.state} onChange={handleInputChange} />
                      </div>
                      <div className="space-y-2">
                         <Input id="district" required placeholder="District" className="h-12 border-border/50 focus:border-gold rounded-xl italic" value={formData.district} onChange={handleInputChange} />
                      </div>
                      <div className="space-y-2">
                         <Input id="place" required placeholder="City / Place / Town" className="h-12 border-border/50 focus:border-gold rounded-xl italic" value={formData.place} onChange={handleInputChange} />
                      </div>
                      <div className="space-y-2">
                         <Input id="landmark" placeholder="Landmark (Optional)" className="h-12 border-border/50 focus:border-gold rounded-xl italic" value={formData.landmark} onChange={handleInputChange} />
                      </div>
                   </div>
                   
                   <div className="space-y-2">
                      <Input id="houseAddress" required placeholder="House Name / Buildling Number" className="h-12 border-border/50 focus:border-gold rounded-xl italic" value={formData.houseAddress} onChange={handleInputChange} />
                   </div>
                </form>
              </div>

              <div className="p-8 rounded-3xl bg-muted/20 border border-border/50 flex items-start gap-4">
                 <ShieldCheck className="h-6 w-6 text-gold shrink-0" />
                 <div className="space-y-1">
                    <p className="font-bold text-sm uppercase tracking-wider">Secure Transaction</p>
                    <p className="text-xs text-muted-foreground leading-relaxed italic">
                      Your data is encrypted and secure. We do not store your credit card or payment details on our servers.
                    </p>
                 </div>
              </div>
            </div>

            {/* Right: Order Summary */}
            <div className="lg:sticky lg:top-36 space-y-8 animate-slide-up" style={{ animationDelay: '200ms' }}>
              <div className="glass p-8 rounded-3xl space-y-8 shadow-xl shadow-gold/5 flex flex-col">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 bg-gold/10 rounded-xl flex items-center justify-center">
                    <CreditCard className="h-5 w-5 text-gold" />
                  </div>
                  <h2 className="text-2xl font-heading">Order Summary</h2>
                </div>

                <div className="space-y-6 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                   {items.map((item) => (
                     <div key={item.product.id} className="flex gap-4 group">
                        <div className="h-20 w-16 bg-muted/30 rounded-lg overflow-hidden shrink-0 border border-border/50">
                           <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                        </div>
                        <div className="flex-1 flex flex-col justify-center">
                           <h4 className="font-heading text-lg group-hover:text-gold transition-colors">{item.product.name}</h4>
                           <p className="text-xs text-muted-foreground uppercase tracking-widest italic">{item.product.size} • Qty: {item.quantity}</p>
                        </div>
                        <div className="flex flex-col justify-center text-right">
                           <p className="text-sm font-bold">{formatPrice(item.product.price * item.quantity)}</p>
                        </div>
                     </div>
                   ))}
                </div>

                <Separator className="bg-border/50" />

                <div className="space-y-4">
                   <div className="flex justify-between items-center text-muted-foreground">
                      <span className="text-sm uppercase tracking-widest font-bold opacity-70">Subtotal</span>
                      <span className="font-medium">{formatPrice(totalPrice)}</span>
                   </div>
                   <div className="flex justify-between items-center text-muted-foreground">
                      <span className="text-sm uppercase tracking-widest font-bold opacity-70">Shipping</span>
                      <span className="text-gold font-bold text-xs">FREE</span>
                   </div>
                   <div className="flex justify-between items-center pt-4 border-t border-border/50">
                      <span className="text-xl font-heading">Total</span>
                      <span className="text-2xl font-heading text-gold">{formatPrice(totalPrice)}</span>
                   </div>
                </div>

                <Button 
                  form="checkout-form"
                  type="submit" 
                  variant="gold" 
                  size="xl" 
                  className="w-full h-14 shadow-xl shadow-gold/20 relative group overflow-hidden"
                  disabled={loading}
                >
                  {loading ? (
                    <Loader2 className="h-6 w-6 animate-spin" />
                  ) : (
                    <span className="relative z-10 flex items-center gap-3 tracking-widest">
                      PAY & PLACE ORDER
                      <CreditCard className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                    </span>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Checkout;
