import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from "@/components/ui/dialog";
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Product } from "@/lib/products";
import { productService } from "@/lib/services/productService";
import { toast } from "sonner";
import { Loader2, ImagePlus, Upload, X } from "lucide-react";
import { Label } from "@/components/ui/label";

const productSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  category: z.enum(["Men", "Women", "Unisex"]),
  price: z.coerce.number().min(1, "Price must be greater than 0"),
  size: z.string().min(1, "Size is required"),
  notes: z.string().min(1, "Notes are required (comma separated)"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  images: z.array(z.string()).default([]),
  isGiftSet: z.boolean().default(false),
});

type ProductFormValues = z.infer<typeof productSchema>;

interface ProductFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  product: Product | null;
}

const ProductForm = ({ isOpen, onClose, onSuccess, product }: ProductFormProps) => {
  const [loading, setLoading] = useState(false);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [newImages, setNewImages] = useState<{ id: string; file: File; preview: string }[]>([]);
  
  // Variants State
  const [variants, setVariants] = useState<{ id: string; size: string; price: number; imageFile?: File; imagePreview?: string; existingImage?: string }[]>([]);

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      category: "Unisex",
      price: 1299,
      size: "50ml",
      notes: "",
      description: "",
      images: [],
      isGiftSet: false,
    },
  });

  useEffect(() => {
    if (product) {
      form.reset({
        name: product.name,
        category: product.category,
        price: product.price,
        size: product.size,
        notes: product.notes.join(", "),
        description: product.description,
        images: product.images,
        isGiftSet: !!product.isGiftSet,
      });
      setExistingImages(product.images);
      setNewImages([]);
      
      // Load variants if they exist
      if (product.variants && product.variants.length > 0) {
         setVariants(product.variants.map((v, i) => ({
            id: `server-${i}`,
            size: v.size,
            price: v.price,
            existingImage: v.image,
            imagePreview: v.image
         })));
      } else {
         setVariants([]);
      }
      
    } else {
      form.reset({
        name: "",
        category: "Unisex",
        price: 1299,
        size: "50ml",
        notes: "",
        description: "",
        images: [],
        isGiftSet: false,
      });
      setExistingImages([]);
      setNewImages([]);
      setVariants([]);
    }
  }, [product, form, isOpen]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      const newFiles = files.map(file => ({
        id: Math.random().toString(36).substring(7),
        file,
        preview: URL.createObjectURL(file)
      }));
      setNewImages(prev => [...prev, ...newFiles]);
    }
  };

  const removeExistingImage = (index: number) => {
    setExistingImages(prev => prev.filter((_, i) => i !== index));
  };

  const removeNewImage = (id: string) => {
    setNewImages(prev => prev.filter(img => img.id !== id));
  };
  
  // Variant Handlers
  const addVariant = () => {
    setVariants(prev => [...prev, { id: Math.random().toString(36).substring(7), size: "", price: 0 }]);
  };
  
  const removeVariant = (id: string) => {
    setVariants(prev => prev.filter(v => v.id !== id));
  };
  
  const updateVariant = (id: string, field: 'size' | 'price', value: any) => {
     setVariants(prev => prev.map(v => v.id === id ? { ...v, [field]: value } : v));
  };
  
  const handleVariantImage = (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
     const file = e.target.files?.[0];
     if (file) {
        setVariants(prev => prev.map(v => v.id === id ? {
           ...v,
           imageFile: file,
           imagePreview: URL.createObjectURL(file)
        } : v));
     }
  };

  const onSubmit = async (values: ProductFormValues) => {
    try {
      setLoading(true);
      
      const uploadedUrls: string[] = [];
      
      // Upload new main images
      for (const img of newImages) {
        try {
          const url = await productService.uploadImage(img.file);
          uploadedUrls.push(url);
        } catch (err) {
            console.error(err);
        }
      }

      const finalImages = [...existingImages, ...uploadedUrls];
      
      // Handle Variant Image Uploads
      const finalVariants = await Promise.all(variants.map(async (v) => {
         let imageUrl = v.existingImage;
         if (v.imageFile) {
            imageUrl = await productService.uploadImage(v.imageFile);
         }
         return {
            size: v.size,
            price: Number(v.price),
            image: imageUrl
         };
      }));

      if (finalImages.length === 0 && finalVariants.length === 0) {
        toast.error("Please add at least one image");
        setLoading(false);
        return;
      }

      const formattedValues = {
        ...values,
        images: finalImages,
        notes: values.notes.split(",").map((n) => n.trim()),
        variants: finalVariants
      };
      
      // Auto-set main price/size from first variant if available
      // Note: We no longer auto-overwrite the base price/size with the first variant.
      // The user-defined base price/size acts as the default "starting from" or "main" display.
      
      // Ensure main image has the variant image if main images are empty
      if (finalVariants.length > 0 && formattedValues.images.length === 0 && finalVariants[0].image) {
          formattedValues.images = [finalVariants[0].image];
      }

      if (product) {
        await productService.updateProduct(product.id, formattedValues as Partial<Product>);
        toast.success("Product updated successfully");
      } else {
        await productService.addProduct(formattedValues as Omit<Product, "id">);
        toast.success("Product added successfully");
      }
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error("Form Submission Error:", error);
      toast.error(error.message || (product ? "Failed to update product" : "Failed to add product"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{product ? "Edit Fragrance" : "Add New Fragrance"}</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-4">
            <div className="grid grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Fragrance Name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Men">Men</SelectItem>
                        <SelectItem value="Women">Women</SelectItem>
                        <SelectItem value="Unisex">Unisex</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
             {/* Variants Section */}
             <div className="space-y-3 bg-muted/20 p-4 rounded-xl border border-dashed border-gold/30">
               <div className="flex items-center justify-between">
                  <Label className="text-gold font-bold uppercase tracking-wider text-xs">Product Variants (Sizes)</Label>
                  <Button type="button" size="sm" variant="outline" onClick={addVariant} className="h-7 text-xs gap-1 border-gold/50 text-gold hover:bg-gold hover:text-white">
                     <ImagePlus className="h-3 w-3" /> Add Variant
                  </Button>
               </div>
               
               {variants.length === 0 ? (
                  <p className="text-xs text-muted-foreground italic text-center py-2">No variants added. Using default Size/Price below.</p>
               ) : (
                  <div className="space-y-3">
                     {variants.map((v, idx) => (
                        <div key={v.id} className="grid grid-cols-12 gap-3 items-end bg-background p-3 rounded-lg border border-border">
                           <div className="col-span-3">
                              <Label className="text-[10px]">Size</Label>
                              <Input 
                                 value={v.size} 
                                 onChange={(e) => updateVariant(v.id, 'size', e.target.value)} 
                                 placeholder="e.g. 100ml" 
                                 className="h-8 text-sm" 
                              />
                           </div>
                           <div className="col-span-3">
                              <Label className="text-[10px]">Price (₹)</Label>
                              <Input 
                                 type="number"
                                 value={v.price} 
                                 onChange={(e) => updateVariant(v.id, 'price', e.target.value)} 
                                 placeholder="Amount" 
                                 className="h-8 text-sm" 
                              />
                           </div>
                           <div className="col-span-5">
                              <Label className="text-[10px]">Variant Image</Label>
                              <div className="flex gap-2 items-center">
                                 {v.imagePreview ? (
                                    <img src={v.imagePreview} className="h-8 w-8 object-cover rounded border" />
                                 ) : <div className="h-8 w-8 bg-muted rounded border" />}
                                 <input 
                                    type="file" 
                                    onChange={(e) => handleVariantImage(v.id, e)} 
                                    className="text-[10px] w-full file:mr-2 file:py-1 file:px-2 file:border-0 file:text-[10px] file:bg-gold/10 file:text-gold hover:file:bg-gold/20 file:rounded-full" 
                                 />
                              </div>
                           </div>
                           <div className="col-span-1 flex justify-end">
                              <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => removeVariant(v.id)}>
                                 <X className="h-4 w-4" />
                              </Button>
                           </div>
                        </div>
                     ))}
                  </div>
               )}
             </div>

            {/* Base Price/Size (Fallback or Default) */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Base Price (₹)</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="size"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Base Size</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. 50ml" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-2">
              <Label>Main Gallery Images (Shared)</Label>
              <div className="grid grid-cols-4 gap-4">
                {/* Existing Images */}
                {existingImages.map((preview, index) => (
                  <div key={`existing-${index}`} className="relative aspect-square rounded-md overflow-hidden border border-border group">
                    <img src={preview} alt={`Existing ${index}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeExistingImage(index)}
                      className="absolute top-1 right-1 bg-destructive text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="h-3 w-3" />
                    </button>
                    {index === 0 && (
                      <div className="absolute bottom-0 inset-x-0 bg-gold/80 text-white text-[8px] py-0.5 text-center uppercase tracking-tighter">
                        Main
                      </div>
                    )}
                  </div>
                ))}
                
                {/* New Images */}
                {newImages.map((img, index) => (
                  <div key={img.id} className="relative aspect-square rounded-md overflow-hidden border border-border group">
                    <img src={img.preview} alt={`New ${index}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeNewImage(img.id)}
                      className="absolute top-1 right-1 bg-destructive text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="h-3 w-3" />
                    </button>
                    {existingImages.length === 0 && index === 0 && (
                      <div className="absolute bottom-0 inset-x-0 bg-gold/80 text-white text-[8px] py-0.5 text-center uppercase tracking-tighter">
                        Main
                      </div>
                    )}
                  </div>
                ))}
                
                <label className="flex flex-col items-center justify-center aspect-square border-2 border-dashed border-muted-foreground/25 rounded-md cursor-pointer hover:border-gold/50 hover:bg-gold/5 transition-all group">
                  <div className="flex flex-col items-center justify-center">
                    <ImagePlus className="h-5 w-5 text-muted-foreground group-hover:text-gold mb-1" />
                    <p className="text-[10px] text-muted-foreground group-hover:text-gold text-center px-1">Add Image</p>
                  </div>
                  <input type="file" className="hidden" accept="image/png, image/jpeg, image/webp" multiple onChange={handleImageChange} />
                </label>
              </div>
              <p className="text-[10px] text-muted-foreground">
                These images appear in the main carousel for all variants.
              </p>
            </div>

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Fragrance Notes</FormLabel>
                  <FormControl>
                    <Input placeholder="Bergamot, Lemon, Musk (comma separated)" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Describe the scent profile and story..." 
                      className="min-h-[100px]"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="isGiftSet"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>
                      This is a Gift Set
                    </FormLabel>
                    <p className="text-xs text-muted-foreground">
                      Enable this to display this item as the featured gift set on the home page.
                    </p>
                  </div>
                </FormItem>
              )}
            />

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading} className="bg-gold hover:bg-gold/90 text-white min-w-[100px]">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : product ? "Save Changes" : "Add Fragrance"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default ProductForm;
