export const formatPrice = (amount: number) => {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
  }).format(amount);
};

export const formatDate = (dateString: string) => {
  return new Intl.DateTimeFormat('tr-TR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateString));
};

export const getStatusColor = (status: string) => {
  switch (status) {
    case 'pending':
      return 'bg-warning/10 text-warning border-warning/20';
    case 'processing':
      return 'bg-accent/10 text-accent border-accent/20';
    case 'shipped':
      return 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20';
    case 'delivered':
      return 'bg-success/10 text-success border-success/20';
    case 'cancelled':
      return 'bg-danger/10 text-danger border-danger/20';
    default:
      return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
  }
};
