/** Formate un montant en euros (ex : 1 499,00 €). */
export const formatPrice = (n: number): string =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n);

/** Extrait un message lisible d'une erreur Axios. */
export const errorMessage = (e: unknown): string => {
  const err = e as { response?: { data?: { message?: string } }; message?: string };
  return err.response?.data?.message ?? err.message ?? 'Une erreur est survenue';
};
