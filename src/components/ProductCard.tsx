import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Product, formatPrice } from "@/lib/products";
import { useCart } from "@/context/CartContext";
import { Plus } from "lucide-react";

interface ProductCardProps {
  product: Product;
  index: number;
}

const ProductCard = ({ product, index }: ProductCardProps) => {
  const { addToCart } = useCart();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product);
  };

  return (
    <article
      className="group relative animate-slide-up bg-white rounded-2xl overflow-hidden transition-all duration-500 hover:shadow-2xl hover:shadow-gold/10 border border-transparent hover:border-gold/20"
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      <Link to={`/product/${product.id}`} className="block h-full">
        {/* Image Container */}
        <div className="relative aspect-[4/5] bg-secondary overflow-hidden">
          <img
            src={product.images[0]}
            alt={`${product.name} - ${product.category}`}
            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110 group-hover:rotate-1"
          />
          
          {/* Glass Overlay Price (Desktop) */}
          <div className="absolute top-4 right-4 glass px-3 py-1.5 rounded-full shadow-sm z-10 transition-transform duration-500 group-hover:-translate-y-1">
             <span className="text-foreground font-bold text-xs uppercase tracking-wider">
               {formatPrice(product.price)}
             </span>
          </div>

          {/* Quick Add Button (Desktop) */}
          <div className="absolute inset-x-4 bottom-4 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-8 group-hover:translate-y-0 z-20">
            <Button
              variant="gold"
              className="w-full shadow-lg shadow-gold/20 font-heading tracking-widest text-[10px] h-11"
              onClick={handleAddToCart}
            >
              <Plus className="h-4 w-4 mr-2" />
              ADD TO CART
            </Button>
          </div>

          {/* Category Badge */}
          <div className="absolute top-4 left-4 glass px-3 py-1 shadow-sm rounded-full">
            <span className="text-[10px] uppercase tracking-[0.3em] font-medium text-gold">
              {product.category}
            </span>
          </div>
        </div>

        {/* Product Info */}
        <div className="p-4 md:p-6 space-y-3 bg-white">
          <div className="space-y-1">
            <h3 className="font-heading text-xl md:text-2xl text-foreground group-hover:text-gold transition-colors duration-300 line-clamp-1">
               {product.name}
            </h3>
            <p className="text-[10px] md:text-xs text-muted-foreground tracking-widest uppercase line-clamp-1 italic">
              {product.notes.join(" • ")}
            </p>
          </div>
          
          {/* Mobile-only layout refinement */}
          <div className="flex md:hidden items-center justify-between pt-2 border-t border-muted/50 mt-4">
             <span className="text-gold font-bold text-base">
               {formatPrice(product.price)}
             </span>
             <Button
                variant="gold"
                size="icon"
                className="h-9 w-9 rounded-full shadow-md shadow-gold/20"
                onClick={handleAddToCart}
              >
                <Plus className="h-5 w-5" />
              </Button>
          </div>
        </div>
      </Link>
    </article>
  );
};

export default ProductCard;
