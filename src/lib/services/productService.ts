import { supabase } from "@/lib/supabase";
import { Product } from "@/lib/products";

// Table name: products
const TABLE_NAME = "products";

const mapToProduct = (data: any): Product => ({
  ...data,
  isGiftSet: data.is_gift_set,
  variants: data.variants || [],
});

const mapToDb = (product: any) => {
  const db: any = { ...product };
  if (db.isGiftSet !== undefined) {
    db.is_gift_set = db.isGiftSet;
    delete db.isGiftSet;
  }
  // Ensure variants is valid JSON or array
  if (!db.variants) {
    db.variants = [];
  }
  return db;
};

export const productService = {
  async getProducts(): Promise<Product[]> {
    const { data, error } = await supabase
      .from(TABLE_NAME)
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching products:", error);
      throw error;
    }

    return (data || []).map(mapToProduct);
  },

  async getProductById(id: string): Promise<Product | null> {
    const { data, error } = await supabase
      .from(TABLE_NAME)
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error(`Error fetching product ${id}:`, error);
      return null;
    }

    return mapToProduct(data);
  },

  async addProduct(product: Omit<Product, "id">): Promise<Product> {
    const dbProduct = mapToDb(product);
    const { data, error } = await supabase
      .from(TABLE_NAME)
      .insert(dbProduct)
      .select();

    if (error) throw error;
    if (!data || data.length === 0) throw new Error("Failed to insert product");
    
    return mapToProduct(data[0]);
  },

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product> {
    const dbUpdates = mapToDb(updates);
    const { data, error } = await supabase
      .from(TABLE_NAME)
      .update(dbUpdates)
      .eq("id", id)
      .select();

    if (error) throw error;
    if (!data || data.length === 0) throw new Error("Product not found or update failed");
    
    return mapToProduct(data[0]);
  },

  async deleteProduct(id: string): Promise<void> {
    const { error } = await supabase
      .from(TABLE_NAME)
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Error deleting product:", error);
      throw error;
    }
  },

  async uploadImage(file: File): Promise<string> {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(filePath, file);

    if (uploadError) {
      console.error("Error uploading image:", uploadError);
      throw uploadError;
    }

    const { data } = supabase.storage
      .from('product-images')
      .getPublicUrl(filePath);

    return data.publicUrl;
  },

  // Mock seed data for initial setup if table is empty
  async seedInitialProducts(initialProducts: Product[]): Promise<{ success: boolean; message: string }> {
    const { data: existing, error: fetchError } = await supabase.from(TABLE_NAME).select("id").limit(1);
    
    if (fetchError) {
      console.error("Error checking existing products:", fetchError);
      return { success: false, message: "Failed to check database: " + fetchError.message };
    }

    if (existing && existing.length === 0) {
      console.log("Seeding products...");
      const dbProducts = initialProducts.map(p => {
        const { id, ...rest } = mapToDb(p);
        return rest;
      });
      
      const { error } = await supabase.from(TABLE_NAME).insert(dbProducts);
      if (error) {
        console.error("Error seeding products:", error);
        return { success: false, message: "Seeding failed: " + error.message };
      }
      return { success: true, message: "Database seeded successfully!" };
    } else {
      console.log("Database already has products, skipping seed.");
      return { success: true, message: "Database already populated. Skipping seed." };
    }
  }
};
