// CS2 map thumbnails: github.com/ghostcap-gaming/cs2-map-images (free to use in CS2 projects)
export const MAP_IMAGES = new Set(["cs_agency", "cs_alpine", "cs_italy", "cs_office", "de_ancient", "de_anubis", "de_basalt", "de_brewery", "de_cache", "de_dogtown", "de_dust2", "de_edin", "de_golden", "de_grail", "de_inferno", "de_jura", "de_mills", "de_mirage", "de_nuke", "de_overpass", "de_palacio", "de_poseidon", "de_rooftop", "de_sanctum", "de_stronghold", "de_thera", "de_train", "de_vertigo"])
export const mapImg = (m?: string) => (m && MAP_IMAGES.has(m) ? `/img/maps/${m}.webp` : null)
