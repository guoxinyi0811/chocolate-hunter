export const STORAGE_KEY = 'chocolate-hunter:v1';
export const emptyRecords = () => ({ version: 1, tried: [], custom: {} });
export function validateRecords(value, brands) {
  if (!value || value.version !== 1 || !Array.isArray(value.tried) || !value.custom || typeof value.custom !== 'object' || Array.isArray(value.custom)) throw new Error('备份文件格式不正确');
  const validIds = new Set(brands.flatMap(b => b.products.map(p => p.id)));
  const custom = {};
  for (const [id, products] of Object.entries(value.custom)) {
    if (!brands.some(b => b.id === id) || !Array.isArray(products) || products.length > 2000) throw new Error('备份中的品牌或产品无效');
    custom[id] = products.map(p => {
      if (!p || typeof p.id !== 'string' || !p.id.startsWith('custom-') || validIds.has(p.id) || typeof p.name !== 'string' || !p.name.trim() || p.name.length > 120) throw new Error('备份中的产品无效');
      validIds.add(p.id); return { id: p.id, name: p.name.trim(), awards: [] };
    });
  }
  if (value.tried.some(id => typeof id !== 'string' || !validIds.has(id))) throw new Error('备份中的尝味记录无效');
  return {version:1, tried:[...new Set(value.tried)], custom};
}
export function mergeRecords(current, incoming) {
  const custom = {...current.custom};
  for (const [id, products] of Object.entries(incoming.custom)) {
    const merged = new Map((custom[id] || []).map(p => [p.id, p]));
    products.forEach(p => merged.set(p.id, p)); custom[id] = [...merged.values()];
  }
  return {version:1,tried:[...new Set([...current.tried,...incoming.tried])],custom};
}
