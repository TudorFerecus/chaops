export const getStatusVariant = (status: string) => {
  switch (status) {
    case 'COMPLETED':
      return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
    case 'FAILED':
      return 'bg-rose-500/10 text-rose-400 border border-rose-500/20';
    case 'RUNNING':
      return 'bg-sky-500/10 text-sky-400 border border-sky-500/20 animate-pulse';
    default:
      return 'bg-gray-500/10 text-gray-400 border border-gray-500/20';
  }
};
