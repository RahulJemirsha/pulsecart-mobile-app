const CATALOG_URL = "https://fakestoreapi.com/products?limit=6";

export async function fetchCatalogItems() {
  const response = await fetch(CATALOG_URL);
  if (!response.ok) {
    throw new Error(`Catalog request failed (${response.status}).`);
  }

  const products = await response.json();
  if (!Array.isArray(products)) {
    throw new Error("The catalog returned an unexpected response.");
  }
  return products;
}

export const apiService = { fetchCatalogItems };
