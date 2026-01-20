// Format property code
export const formatPropertyCode = (code) => {
  if (!code) return 'N/A';
  return `JP-${String(code).padStart(4, '0')}`;
};

// Format currency
export const formatCurrency = (amount) => {
  if (!amount) return 'N/A';
  return new Intl.NumberFormat('en-LK', {
    style: 'currency',
    currency: 'LKR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

// Format date
export const formatDate = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('en-LK', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

// Format time
export const formatTime = (time) => {
  if (!time) return 'N/A';
  return time;
};

