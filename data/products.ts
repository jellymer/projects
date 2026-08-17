import "server-only";
import { firestore, getTotalPages } from "@/firebase/server";
import { ProductStatus } from "@/types/productStatus";
import { Product } from "@/types/product";
import { ProductCategory } from "@/types/productCategory";
import { StockStatus } from "@/types/stockStatus";
import { unstable_cache } from "next/cache";

type GetProductsOptions = {
  filters?:{
    productName?: string | null;
    productCategory?: ProductCategory[] | string[] | null;
    productStatus?: ProductStatus[] | string[] | null;
    stockStatus?: StockStatus[] | string[] | null;
    excludeArchived?: boolean;
  };

  pagination?:{
    page?: number;
    pageSize?: number;
  };
};

const getCachedProducts = unstable_cache(
  async (options?: GetProductsOptions) => {
    const page = options?.pagination?.page || 1;
    const pageSize = options?.pagination?.pageSize || 10;
    const { productCategory, productStatus, stockStatus, productName, excludeArchived } = options?.filters || {};

    let productsQuery: FirebaseFirestore.Query = firestore.collection("products").orderBy("updated", "desc");

    const validCategories = (productCategory || []).filter(
      (c) => c && (c as string) !== "all"
    );
    const validStatuses = (productStatus || []).filter(
      (s) => s && (s as string) !== "all"
    );
    const validStockStatuses = (stockStatus || []).filter(
      (s) => s && (s as string) !== "all"
    );

    if (validCategories.length > 0) {
      productsQuery = productsQuery.where("productCategory", "in", validCategories);
    }

    if (validStatuses.length > 0) {
      productsQuery = productsQuery.where("productStatus", "in", validStatuses);
    } else if (excludeArchived) {
      productsQuery = productsQuery.where("productStatus", "!=", "Archived");
    }

    if (validStockStatuses.length > 0) {
      productsQuery = productsQuery.where("stockStatus", "in", validStockStatuses);
    }

    if (productName && productName.trim() !== "") {
      const queryTerm = productName.trim().toLowerCase();

      const snapshot = await productsQuery.get();
      let allProducts = snapshot.docs.map(
        (doc) =>
          ({
            id: doc.id,
            ...doc.data(),
          } as Product)
      );

      const filteredProducts = allProducts.filter((product) =>
        product.productName?.toLowerCase().includes(queryTerm)
      );

      const totalCount = filteredProducts.length;
      const calculatedTotalPages = Math.ceil(totalCount / pageSize) || 1;
      const startIndex = (page - 1) * pageSize;
      const paginatedData = filteredProducts.slice(startIndex, startIndex + pageSize);

      return { data: paginatedData, totalPages: calculatedTotalPages };
    }

    const totalPages = await getTotalPages(productsQuery, pageSize);
    const productsSnapshot = await productsQuery
      .limit(pageSize)
      .offset((page - 1) * pageSize)
      .get();

    const products = productsSnapshot.docs.map(
      (doc) =>
        ({
          id: doc.id,
          ...doc.data(),
        } as Product)
    );

    return { data: products, totalPages };
  },
  ["products-catalog-cache"],
  {
    revalidate: 10,
    tags: ["products"],
  }
);

export const getProducts = async (options?: GetProductsOptions) => {
  return getCachedProducts(options);
};

export const getProductsCriticalCount = async () => {
  let productsQuery = firestore.collection("products").orderBy("updated", "desc");
  productsQuery = productsQuery.where("stockStatus", "==", "Critical");

  const countSnapshot = await productsQuery.get();
  return { countData: countSnapshot.size };
};

export const getProductsOutOfStockCount = async () => {
  let productsQuery = firestore.collection("products").orderBy("updated", "desc");
  productsQuery = productsQuery.where("stockStatus", "==", "Out-of-Stock");

  const countSnapshot = await productsQuery.get();
  return { countData: countSnapshot.size };
};

export const getProductById = async (productId: string) => {
  const productSnapshot = await firestore
    .collection("products")
    .doc(productId)
    .get();

  if (!productSnapshot.exists) {
    return null;
  }

  return { id: productSnapshot.id, ...productSnapshot.data() } as Product;
};

export const getProductsById = async (productIds: string[]) => {
  if (!productIds.length) {
    return [];
  }
  const productsSnapshot = await firestore
    .collection("products")
    .where("__name__", "in", productIds)
    .get();

  return productsSnapshot.docs.map(
    (doc) =>
      ({
        id: doc.id,
        ...doc.data(),
      } as Product)
  );
};

export const getFeaturedProducts = async (limitCount = 3) => {
  try {
    const productsSnapshot = await firestore
      .collection("products")
      .where("productStatus", "==", "Active")
      .limit(limitCount)
      .get();

    const products = productsSnapshot.docs.map(
      (doc) =>
        ({
          id: doc.id,
          ...doc.data(),
        } as Product)
    );

    return JSON.parse(JSON.stringify(products));
  } catch (error) {
    console.error("Error fetching featured products:", error);
    return [];
  }
};