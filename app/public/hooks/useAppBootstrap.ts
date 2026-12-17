import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/client";
import { QK } from "@/lib/queryKeys";

export interface AppBootstrapPayload {
  settings: Record<string, unknown>;
  categories: Array<{ subCategories?: unknown[]; [key: string]: unknown }>;
  brands: unknown[];
  activeFlashSale: unknown;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    avatar?: string;
    points: number;
  } | null;
  cart: unknown;
}

/**
 * Gọi GET /api/bootstrap 1 lần duy nhất khi mở ứng dụng và hydrate trực tiếp
 * vào TanStack Query cache cho settings, categories, brands, activeFlashSale.
 * Các hook con (useSetting, useCategories, useBrands, FlashSaleSection) tự đọc
 * từ cache mà không bắn thêm request trùng lặp.
 */
export function useAppBootstrap() {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: ["app-bootstrap"],
    queryFn: async () => {
      const data = await apiClient.get<AppBootstrapPayload>("/bootstrap");

      if (data.settings) {
        queryClient.setQueryData(QK.settings(), data.settings);
      }

      if (Array.isArray(data.categories)) {
        const sortedCategories = [...data.categories].sort((a, b) => {
          const aCount = Array.isArray(a.subCategories) ? a.subCategories.length : 0;
          const bCount = Array.isArray(b.subCategories) ? b.subCategories.length : 0;
          return bCount - aCount;
        });
        queryClient.setQueryData(QK.categories(), sortedCategories);
      }

      if (Array.isArray(data.brands)) {
        queryClient.setQueryData(QK.brands(), data.brands);
      }

      if (data.activeFlashSale !== undefined) {
        queryClient.setQueryData(["active_flash_sale"], data.activeFlashSale);
      }

      return data;
    },
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });
}
