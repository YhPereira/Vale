import { supabase } from './supabase';

export function toAsset(row) {
  return {
    code: row.code,
    name: row.name,
    cat: row.cat,
    sector: row.sector,
    prateleira: row.prateleira,
    loc: row.loc,
    status: row.status,
    employee: row.employee || '',
    employeeName: row.employee_name || ''
  };
}

export function toMovement(row) {
  return {
    date: row.date,
    code: row.code,
    item: row.item,
    type: row.type,
    location: row.location,
    employee: row.employee,
    obs: row.obs || ''
  };
}

export async function loadInventory() {
  const [assetsResult, movementsResult] = await Promise.all([
    supabase.from('assets').select('*').order('code'),
    supabase.from('movements').select('*').order('created_at', { ascending: false })
  ]);

  if (assetsResult.error) throw assetsResult.error;
  if (movementsResult.error) throw movementsResult.error;

  return {
    assets: assetsResult.data.map(toAsset),
    movements: movementsResult.data.map(toMovement)
  };
}

export async function insertAsset(asset) {
  const { error } = await supabase.from('assets').insert({
    code: asset.code,
    name: asset.name,
    cat: asset.cat,
    sector: asset.sector,
    prateleira: asset.prateleira,
    loc: asset.loc,
    status: asset.status,
    employee: asset.employee,
    employee_name: asset.employeeName
  });
  if (error) throw error;
}

export async function updateAsset(code, status, employeeName = '', employee = '') {
  const { error } = await supabase
    .from('assets')
    .update({ status, employee_name: employeeName, employee })
    .eq('code', code);
  if (error) throw error;
}

export async function insertMovement(movement) {
  const { error } = await supabase.from('movements').insert({
    date: movement.date,
    code: movement.code,
    item: movement.item,
    type: movement.type,
    location: movement.location,
    employee: movement.employee,
    obs: movement.obs
  });
  if (error) throw error;
}
