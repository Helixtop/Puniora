import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { products as staticProducts, giftSet, formatPrice } from "@/lib/products";
import ProductCard from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";
import { Gift, Loader2, Plus } from "lucide-react";
import { productService } from "@/lib/services/productService";
import { Product } from "@/lib/products";

const ProductGrid = () => {
  const { addToCart } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDynamicProducts = async () => {
      try {
        setLoading(true);
        const dynamicProducts = await productService.getProducts();
        if (dynamicProducts && dynamicProducts.length > 0) {
          setProducts(dynamicProducts);
        } else {
          // Auto-seed if empty
          console.log("No products found, auto-seeding...");
          const allToSeed = [...staticProducts, { ...giftSet, isGiftSet: true }];
          await productService.seedInitialProducts(allToSeed);
          
          // Re-fetch after seeding
          const seededProducts = await productService.getProducts();
          setProducts(seededProducts);
        }
      } catch (error) {
        console.error("Failed to fetch products from Supabase, using static data:", error);
      } finally {
        setLoading(false);
    }
  };

  fetchDynamicProducts();
}, []);

const displayProducts = products.filter(p => !p.isGiftSet);
const activeGiftSet = products.find(p => p.isGiftSet) || giftSet;

return (
  <section id="collection" className="py-24 bg-background">
    <div className="container mx-auto px-6">
      {/* Section Header */}
      <div className="text-center mb-16 animate-slide-up">
        <span className="text-xs uppercase tracking-[0.4em] text-gold mb-4 block">
          Our Fragrances
        </span>
        <h2 className="font-heading text-3xl md:text-5xl mb-4">
          The Collection
        </h2>
        <p className="text-muted-foreground max-w-lg mx-auto">
          Each scent is a masterpiece, crafted with the finest ingredients 
          to evoke emotion and create lasting memories.
        </p>
      </div>

      {/* Product Grid */}
      {loading && products.length === 0 ? (
        <div className="flex justify-center py-24">
          <Loader2 className="h-10 w-10 animate-spin text-gold" />
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 md:gap-12 mb-24">
          {displayProducts.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
          {!loading && displayProducts.length === 0 && (
            <div className="col-span-full py-24 text-center text-muted-foreground italic border border-dashed border-border/50 rounded-3xl animate-fade-in">
              No fragrances available yet. Add them from the admin panel!
            </div>
          )}
        </div>
      )}

      {/* Gift Set Feature */}
      <div className="relative bg-white rounded-[40px] overflow-hidden animate-slide-up shadow-2xl shadow-gold/5 border border-border/50">
        <div className="grid md:grid-cols-2 gap-0">
          {/* Gift Set Images */}
          <div className="relative aspect-square md:aspect-auto bg-muted/30 overflow-hidden group">
             <div className="absolute inset-0 bg-gold/5 backdrop-blur-[2px] z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
             <div className="absolute inset-0 flex items-center justify-center p-8 md:p-16 z-20">
                <div className="grid grid-cols-3 gap-4 max-w-lg transition-transform duration-1000 group-hover:scale-110">
                  {displayProducts.slice(0, 3).map((product, i) => (
                    <img
                      key={product.id}
                      src={product.images[0]}
                      alt={product.name}
                      style={{ animationDelay: `${i * 200}ms` }}
                      className="w-full aspect-[3/4] object-cover shadow-2xl rounded-lg floating"
                    />
                  ))}
                </div>
             </div>
          </div>

          {/* Gift Set Info */}
          <div className="flex flex-col justify-center p-10 md:p-20 space-y-8 bg-white">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gold/10 rounded-lg">
                   <Gift className="h-5 w-5 text-gold" />
                </div>
                <span className="text-[10px] md:text-xs uppercase tracking-[0.4em] text-gold font-bold">
                  The Ultimate Experience
                </span>
              </div>
              <Link to={`/product/${activeGiftSet.id}`} className="block group">
                <h3 className="font-heading text-4xl md:text-5xl leading-tight group-hover:text-gold transition-colors duration-300">
                  {activeGiftSet.name}
                </h3>
              </Link>
            </div>

            <p className="text-muted-foreground text-lg leading-relaxed italic border-l-2 border-gold/20 pl-6">
              {activeGiftSet.description}
            </p>

            <div className="flex flex-col space-y-6">
              <div className="flex items-center gap-6">
                <span className="text-4xl font-heading gold-text-gradient">
                  {formatPrice(activeGiftSet.price)}
                </span>
                <div className="flex flex-col">
                   <span className="text-sm text-muted-foreground line-through opacity-50">
                    {formatPrice(displayProducts.reduce((sum, p) => sum + p.price, 0))}
                  </span>
                  <span className="text-xs font-bold text-gold uppercase tracking-widest">
                    Save {formatPrice(displayProducts.reduce((sum, p) => sum + p.price, 0) - activeGiftSet.price)}
                  </span>
                </div>
              </div>

              <Button
                variant="gold"
                size="xl"
                className="w-full sm:w-auto h-14 shadow-xl shadow-gold/20 group overflow-hidden relative"
                onClick={() => addToCart(activeGiftSet)}
              >
                <span className="relative z-10 flex items-center gap-3">
                   ADD GIFT SET TO CART
                   <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
                </span>
              </Button>
            </div>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
};

export default ProductGrid;
