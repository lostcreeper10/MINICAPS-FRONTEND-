// frontend/lib/auth.ts
export const setToken = (token: string) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('creeper_jwt', token);
  }
};

export const getToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('creeper_jwt');
  }
  return null;
};

export const removeToken = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('creeper_jwt');
  }
};