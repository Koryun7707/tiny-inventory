export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-US').format(num);
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(dateString: string): string {
  return new Date(dateString).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatPercentage(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    electronics: 'Electronics',
    clothing: 'Clothing',
    food: 'Food',
    furniture: 'Furniture',
    toys: 'Toys',
    other: 'Other',
  };
  return labels[category] || category;
}

export function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    electronics: 'bg-blue-100 text-blue-800',
    clothing: 'bg-purple-100 text-purple-800',
    food: 'bg-green-100 text-green-800',
    furniture: 'bg-amber-100 text-amber-800',
    toys: 'bg-pink-100 text-pink-800',
    other: 'bg-gray-100 text-gray-800',
  };
  return colors[category] || colors.other;
}

export function getStockStatus(quantity: number): {
  label: string;
  color: string;
} {
  if (quantity === 0) {
    return { label: 'Out of Stock', color: 'bg-red-100 text-red-800' };
  }
  if (quantity < 10) {
    return { label: 'Low Stock', color: 'bg-yellow-100 text-yellow-800' };
  }
  return { label: 'In Stock', color: 'bg-green-100 text-green-800' };
}
