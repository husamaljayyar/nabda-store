// Partition the homepage catalogue once so no product card appears in two visible sections.
export function partitionHomepageProducts(products) {
  const newArrivals = products.slice(0, 4);
  const alreadyShown = new Set(newArrivals.map((product) => product.slug));

  const fewLeft = products
    .filter((product) => product.stock > 0 && product.stock <= 5 && !alreadyShown.has(product.slug))
    .sort((a, b) => a.stock - b.stock || a.id - b.id)
    .slice(0, 2);

  for (const product of fewLeft) alreadyShown.add(product.slug);

  const fragranceProducts = products.filter(
    (product) => product.kind === "PERFUME" && !alreadyShown.has(product.slug),
  );
  const watchProducts = products.filter(
    (product) => product.kind === "WATCH" && !alreadyShown.has(product.slug),
  );

  return { newArrivals, fewLeft, fragranceProducts, watchProducts };
}
