'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import { endpoints } from '@/lib/api/endpoints';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function TopProducts() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['top-products'],
    queryFn: async () => {
      const response = await apiClient.get(endpoints.data.topProducts);
      return response.data;
    },
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Top Products</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-muted animate-pulse"></div>
                  <div className="h-4 bg-muted rounded w-24 animate-pulse"></div>
                </div>
                <div className="h-4 bg-muted rounded w-16 animate-pulse"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  // Use real data from API, show empty state if error
  const productsData = data || [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top Products</CardTitle>
        {error && (
          <p className="text-sm text-muted-foreground">Unable to load product data</p>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {productsData.slice(0, 5).map((product: any, index: number) => (
            <div key={product.product_name} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-medium text-primary">
                  {index + 1}
                </div>
                <span className="text-sm font-medium">{product.product_name}</span>
              </div>
              <div className="text-sm text-muted-foreground">
                ${product.total_revenue?.toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
