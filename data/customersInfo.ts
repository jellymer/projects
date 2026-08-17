import "server-only";
import { firestore, getTotalPages } from "@/firebase/server";
import { UserInfo } from "@/types/userInfo";

export type GetCustomersOptions = {
  search?: string | null;
  filters?: {
  search?: string | null;
  city?: string | null;
};
  pagination?: {
    page?: number;
    pageSize?: number;
};

};

export const getCustomers = async (options?: GetCustomersOptions) => {
  const page = options?.pagination?.page || 1;
  const pageSize = options?.pagination?.pageSize || 10;
  
  const searchTerm = options?.search ?? options?.filters?.search ?? "";

  let customersQuery = firestore.collection("userInfo").orderBy("updatedAt", "desc");

  if (searchTerm && searchTerm.trim() !== "") {
    const queryTerm = searchTerm.trim().toLowerCase();

    const snapshot = await customersQuery.get();
    const allCustomers = snapshot.docs
      .map((doc) => {
        const data = doc.data();
        return {
          uid: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt || null,
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : data.updatedAt || null,
        } as UserInfo;
      })

      .filter((customer) => (customer as any).role !== "admin" && !(customer as any).isAdmin);

    const filteredCustomers = allCustomers.filter((customer) =>
      customer.name?.toLowerCase().includes(queryTerm) ||
      customer.email?.toLowerCase().includes(queryTerm)
    );

    const totalCount = filteredCustomers.length;
    const calculatedTotalPages = Math.ceil(totalCount / pageSize) || 1;
    const startIndex = (page - 1) * pageSize;
    const paginatedData = filteredCustomers.slice(startIndex, startIndex + pageSize);

    return { data: paginatedData, totalPages: calculatedTotalPages };
  }

  const snapshot = await customersQuery.get();
  const nonAdminCustomers = snapshot.docs
    .map((doc) => {
      const data = doc.data();
      return {
        uid: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt || null,
        updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : data.updatedAt || null,
      } as UserInfo;
    })
    
    .filter((customer) => (customer as any).role !== "admin" && !(customer as any).isAdmin);

  const totalCount = nonAdminCustomers.length;
  const totalPages = Math.ceil(totalCount / pageSize) || 1;
  const startIndex = (page - 1) * pageSize;
  const paginatedCustomers = nonAdminCustomers.slice(startIndex, startIndex + pageSize);

  return { data: paginatedCustomers, totalPages };
};