const placeholderImages = ['photo-1546445317-29f4545e9d53', 'photo-1619566636858-adf3ef46400b'];

function hasSellerPhoto(images) {
  let parsed = images;
  if (typeof parsed === 'string') {
    try { parsed = JSON.parse(parsed); } catch { parsed = [parsed]; }
  }
  const firstImage = Array.isArray(parsed) ? parsed.find(Boolean) : null;
  return Boolean(firstImage && !placeholderImages.some((id) => String(firstImage).includes(id)));
}

export function getSaleReadiness(listing = {}) {
  const hasPickupPin = listing.latitude !== null && listing.latitude !== undefined && listing.latitude !== ''
    && listing.longitude !== null && listing.longitude !== undefined && listing.longitude !== ''
    && Number.isFinite(Number(listing.latitude)) && Number.isFinite(Number(listing.longitude));
  const common = [
    { label: 'Clear listing description', complete: Boolean(listing.description?.trim()) },
    { label: 'Quality grade selected', complete: Boolean(listing.quality_grade?.trim()) },
    { label: 'Real listing photo added', complete: hasSellerPhoto(listing.images) },
    { label: 'Farm pickup point marked', complete: hasPickupPin },
  ];
  const specific = listing.type === 'livestock'
    ? [
        { label: 'Breed provided', complete: Boolean(listing.animal_breed?.trim()) },
        { label: 'Age provided', complete: Boolean(listing.animal_age?.trim()) },
        { label: 'Vaccination details provided', complete: Boolean(listing.animal_vaccination_status?.trim()) },
        { label: 'Health record or disclosure provided', complete: Boolean(listing.animal_health_record?.trim()) },
      ]
    : [
        { label: 'Variety provided', complete: Boolean(listing.produce_variety?.trim()) },
        { label: 'Lot quantity provided', complete: Boolean(listing.produce_quantity?.trim()) },
        { label: 'Harvest date provided', complete: Boolean(listing.produce_harvest_date?.trim()) },
        { label: 'Handling or shelf-life details provided', complete: Boolean(listing.produce_freshness_duration?.trim()) },
      ];
  const items = [...common, ...specific];
  return { items, completed: items.filter((item) => item.complete).length, total: items.length };
}
