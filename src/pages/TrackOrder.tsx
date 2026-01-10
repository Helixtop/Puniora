import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { orderService, Order } from "@/lib/services/orderService";
import { formatPrice } from "@/lib/products";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Search, Package, MapPin, ChevronRight, ArrowLeft, Clock, User } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { toast } from "sonner";

const TrackOrder = () => {
  const [orderId, setOrderId] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Auto-detect last order from localStorage
    const lastOrderId = localStorage.getItem("puniora_last_order");
    if (lastOrderId) {
      handleTrack(lastOrderId);
    }
  }, []);

  const handleTrack = async (id: string = orderId) => {
    if (!id.trim()) {
      toast.error("Please enter a valid Order ID");
      return;
    }

    try {
      setLoading(true);
      const data = await orderService.getOrderById(id.trim());
      if (data) {
        setOrder(data);
        setOrderId(id.trim());
      } else {
        toast.error("Order not found. Please check the ID.");
      }
    } catch (error) {
      console.error("Tracking error:", error);
      toast.error("Could not find order. Verify the ID.");
    } finally {
      setLoading(false);
    }
  };

  const statusSteps = [
    { label: "Order Placed", icon: Clock },
    { label: "Packed", icon: Package },
    { label: "Shipped", icon: Package },
    { label: "Out for Delivery", icon: MapPin },
    { label: "Delivered", icon: ChevronRight },
  ];

  const currentStatusIndex = statusSteps.findIndex(s => s.label === order?.tracking_status);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      
      <main className="flex-1 pt-32 pb-20">
        <div className="container mx-auto px-6 max-w-4xl">
          <div className="text-center space-y-4 mb-12">
             <h1 className="text-4xl md:text-5xl font-heading">Track Your Luxury Order</h1>
             <p className="text-muted-foreground italic">Enter your Order ID to see the current status of your fragrance.</p>
          </div>

          <div className="glass p-8 rounded-3xl shadow-xl shadow-gold/5 mb-12">
             <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                   <Input 
                      placeholder="Enter Order ID (e.g. 550e8400...)" 
                      className="h-14 rounded-2xl border-border/50 focus:border-gold pl-12 italic"
                      value={orderId}
                      onChange={(e) => setOrderId(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleTrack()}
                   />
                   <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                </div>
                <Button 
                   onClick={() => handleTrack()} 
                   disabled={loading}
                   variant="gold"
                   size="xl"
                   className="h-14 px-10 rounded-2xl shadow-lg shadow-gold/20"
                >
                   {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "TRACK NOW"}
                </Button>
             </div>
          </div>

          {order ? (
            <div className="animate-slide-up space-y-10">
               {/* Order Status Progress */}
               <div className="glass p-10 rounded-3xl border-gold/10">
                  <div className="flex justify-between items-center mb-10">
                     <div className="space-y-1">
                        <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-gold">Order #{order.id.slice(0, 8)}</p>
                        <h2 className="text-2xl font-heading">{order.tracking_status}</h2>
                     </div>
                     <div className="text-right">
                        <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-muted-foreground">Placed On</p>
                        <p className="font-medium">{new Date(order.created_at).toLocaleDateString()}</p>
                     </div>
                  </div>

                  <div className="relative pt-10 pb-4">
                     {/* Progress Bar Background */}
                     <div className="absolute top-[52px] left-[5%] right-[5%] h-1 bg-muted/30 rounded-full" />
                     {/* Progress Bar Active */}
                     <div 
                        className="absolute top-[52px] left-[5%] h-1 bg-gold rounded-full transition-all duration-1000 ease-out" 
                        style={{ width: `${(currentStatusIndex / (statusSteps.length - 1)) * 90}%` }}
                     />
                     
                     <div className="relative flex justify-between">
                        {statusSteps.map((step, index) => {
                           const isCompleted = index <= currentStatusIndex;
                           const isCurrent = index === currentStatusIndex;
                           return (
                              <div key={step.label} className="flex flex-col items-center group w-1/5">
                                 <div className={`h-10 w-10 rounded-full flex items-center justify-center border-2 z-10 transition-all duration-500 ${
                                    isCompleted ? 'bg-gold border-gold text-white scale-110 shadow-lg shadow-gold/30' : 'bg-white border-muted-foreground/20 text-muted-foreground opacity-50'
                                 }`}>
                                    <step.icon className={`h-5 w-5 ${isCurrent ? 'animate-pulse' : ''}`} />
                                 </div>
                                 <span className={`mt-4 text-[9px] uppercase tracking-widest font-bold text-center leading-tight transition-colors ${
                                    isCompleted ? 'text-foreground' : 'text-muted-foreground'
                                 }`}>
                                    {step.label}
                                 </span>
                              </div>
                           );
                        })}
                     </div>
                  </div>

                  {order.tracking_id && (
                     <div className="mt-12 bg-gold/5 border border-gold/10 p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                           <div className="h-10 w-10 bg-gold/10 rounded-xl flex items-center justify-center">
                              <Package className="h-5 w-5 text-gold" />
                           </div>
                           <div>
                              <p className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground">Courier / Tracking ID</p>
                              <p className="font-bold tracking-wider">{order.tracking_id}</p>
                           </div>
                        </div>
                        <Button variant="outline" size="sm" className="border-gold/30 text-gold hover:bg-gold/10 rounded-full italic">
                           Trace on Courier Site
                        </Button>
                     </div>
                  )}
               </div>

               {/* Order Summary Summary */}
               <div className="grid md:grid-cols-2 gap-8">
                  <div className="glass p-8 rounded-3xl space-y-6">
                     <h3 className="text-xl font-heading border-b border-border/50 pb-4">Shipping Details</h3>
                     <div className="space-y-4 text-sm italic text-muted-foreground">
                        <div className="flex items-center gap-3">
                           <User className="h-4 w-4 text-gold" />
                           <span className="font-bold text-foreground not-italic">{order.customer_name}</span>
                        </div>
                        <div className="flex items-center gap-3">
                           <MapPin className="h-4 w-4 text-gold" />
                           <span>
                              {order.address_json.houseAddress}, {order.address_json.place}<br />
                              {order.address_json.district}, {order.address_json.state}
                           </span>
                        </div>
                     </div>
                  </div>

                  <div className="glass p-8 rounded-3xl space-y-6">
                     <h3 className="text-xl font-heading border-b border-border/50 pb-4">Order Summary</h3>
                     <div className="space-y-4">
                        {order.items.map((item, i) => (
                           <div key={i} className="flex justify-between items-center text-sm font-medium">
                              <span>{item.name} <span className="text-muted-foreground italic">(x{item.quantity})</span></span>
                              <span>{formatPrice(item.price * item.quantity)}</span>
                           </div>
                        ))}
                        <div className="pt-4 border-t border-border/30 flex justify-between items-center">
                           <span className="font-heading">Total Paid</span>
                           <span className="text-xl font-heading text-gold">{formatPrice(order.total_amount)}</span>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
          ) : (
            !loading && (
               <div className="text-center py-20 px-8 glass rounded-3xl border-dashed border-gold/20 flex flex-col items-center">
                  <div className="h-20 w-20 bg-muted/30 rounded-full flex items-center justify-center mb-6">
                     <Package className="h-10 w-10 text-muted-foreground opacity-30" />
                  </div>
                  <h3 className="text-2xl font-heading mb-2">No Order Loaded</h3>
                  <p className="text-muted-foreground italic max-w-sm">
                     Enter your Order ID provided during checkout to track your fragrance's journey.
                  </p>
               </div>
            )
          )}
          
          <div className="mt-12 text-center">
             <Link to="/" className="text-sm text-muted-foreground hover:text-gold transition-colors inline-flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" /> Back to Boutique
             </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default TrackOrder;
