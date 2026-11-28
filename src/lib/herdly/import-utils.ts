import * as XLSX from 'xlsx';
export function excelDate(value:unknown):string {
 if(typeof value==='number'){const d=XLSX.SSF.parse_date_code(value);if(d)return `${d.y}-${String(d.m).padStart(2,'0')}-${String(d.d).padStart(2,'0')}`;}
 const text=String(value??'').trim();if(/^\d{4}-\d{2}-\d{2}$/.test(text))return text;const match=text.match(/^(\d{2})[./](\d{2})[./](\d{4})$/);return match?`${match[3]}-${match[2]}-${match[1]}`:text;
}
export const importFields=[['inj','ИНЖ'],['inventory_number','Инвентарный номер'],['name','Кличка'],['sex','Пол'],['breed','Порода'],['birth_date','Дата рождения'],['group_id','Группа'],['status','Статус']] as const;
