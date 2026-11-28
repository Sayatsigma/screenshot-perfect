import { queryOptions } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';
export type Tables = Database['public']['Tables'];
export type Animal = Tables['animals']['Row'];
export type Group = Tables['animal_groups']['Row'];
export type Role = Database['public']['Enums']['app_role'];
export const statusOptions = ['Активное', 'Дойное', 'Сухостой', 'Стельное', 'Молодняк', 'Выбыло'];
export const roles: Record<Role,string> = { manager:'Руководитель', zootechnician:'Зоотехник', veterinarian:'Ветеринар', operator:'Оператор' };
export const canEdit = (role: Role | null, kind: string) => role === 'manager' || (kind === 'veterinary' ? role === 'veterinarian' : role === 'zootechnician');
async function allRows<T extends keyof Tables>(table:T):Promise<Tables[T]['Row'][]> {
 const rows:Tables[T]['Row'][]=[];
 for(let start=0;;start+=1000) {
  const {data,error}=await supabase.from(table).select('*').range(start,start+999);
  if(error) throw error;
  const batch=data as unknown as Tables[T]['Row'][];
  rows.push(...batch); if(batch.length<1000) break;
 }
 return rows;
}
export const farmOptions = queryOptions({queryKey:['farm'],queryFn:async()=>{
 const [animals,groups,milk,veterinary,inseminations,movements,tasks,audit,calvings,disposals] = await Promise.all([allRows('animals'),allRows('animal_groups'),allRows('milk_records'),allRows('veterinary_records'),allRows('inseminations'),allRows('animal_movements'),allRows('tasks'),allRows('audit_logs'),allRows('calvings'),allRows('animal_disposals')]);
 return {animals,groups,milk,veterinary,inseminations,movements,tasks,audit,calvings,disposals};
},staleTime:30_000});
export type Farm = { animals: Animal[]; groups: Group[]; milk: Tables['milk_records']['Row'][]; veterinary: Tables['veterinary_records']['Row'][]; inseminations: Tables['inseminations']['Row'][]; movements: Tables['animal_movements']['Row'][]; tasks: Tables['tasks']['Row'][]; audit: Tables['audit_logs']['Row'][]; calvings: Tables['calvings']['Row'][]; disposals: Tables['animal_disposals']['Row'][] };
export const number = (value:number) => new Intl.NumberFormat('ru-RU',{maximumFractionDigits:1}).format(value);
export const dateLabel = (value:string|null) => value ? new Date(value).toLocaleDateString('ru-RU') : 'Не указано';
export const today = () => new Date().toISOString().slice(0,10);
export function animalIssues(animals:Animal[]) {
 return animals.flatMap(animal=>{
  const issues:{animal:Animal;title:string;severity:string;reason:string}[]=[];
  if(!animal.inj) issues.push({animal,title:'Не указан ИНЖ',severity:'Высокий',reason:'Добавьте идентификационный номер животного.'});
  if(!animal.inventory_number) issues.push({animal,title:'Нет инвентарного номера',severity:'Высокий',reason:'Сверьте номер с реестром фермы.'});
  if(!animal.group_id) issues.push({animal,title:'Не назначена группа',severity:'Средний',reason:'Укажите текущую группу стада.'});
  if(!animal.birth_date || animal.birth_date>today()) issues.push({animal,title:'Проверьте дату рождения',severity:'Высокий',reason:'Дата отсутствует или находится в будущем.'});
  if(!animal.mother_id && !animal.father_id) issues.push({animal,title:'Не заполнено происхождение',severity:'Низкий',reason:'Уточните родителей, не подставляйте неизвестные данные.'});
  return issues;
 });
}
export function milkDays(milk:Tables['milk_records']['Row'][],days:number) {
 const totals = new Map<string,number>();
 for(const r of milk) totals.set(r.date,(totals.get(r.date)??0)+Number(r.liters));
 return [...totals].sort(([a],[b])=>a.localeCompare(b)).slice(-days).map(([date,liters])=>({date,label:new Date(date).toLocaleDateString('ru-RU',{day:'numeric',month:'short'}),liters}));
}
export function exportCsv(filename:string, rows:Record<string,unknown>[]) {
 const keys=Object.keys(rows[0]??{});const escape=(v:unknown)=>`"${String(v??'').replaceAll('"','""')}"`;
 const text='\uFEFF'+[keys.map(escape).join(';'),...rows.map(r=>keys.map(k=>escape(r[k])).join(';'))].join('\n');
 const url=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=filename;a.click();URL.revokeObjectURL(url);
}
