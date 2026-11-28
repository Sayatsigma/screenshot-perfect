import {describe,it,expect} from 'vitest';
import {canEdit,animalIssues,type Animal} from '@/lib/herdly/data';
import {animalSchema} from '@/lib/herdly/validation';
import {excelDate} from '@/lib/herdly/import-utils';
const animal:Animal={id:'20000000-0000-0000-0000-000000000001',inj:'KZ1500000001',inventory_number:'1001',name:'Зорька',sex:'Самка',breed:'Голштинская',birth_date:'2022-03-12',group_id:'10000000-0000-0000-0000-000000000001',status:'Дойное',mother_id:null,father_id:null,notes:'',assigned_to:null,is_demo:true,created_at:'2026-11-28',updated_at:'2026-11-28'};
describe('Herdly farm rules',()=>{
 it('manager has full record-edit access',()=>{expect(canEdit('manager','animals')).toBe(true);expect(canEdit('manager','veterinary')).toBe(true);});
 it('zootechnician can edit animals but not veterinary records',()=>{expect(canEdit('zootechnician','animals')).toBe(true);expect(canEdit('zootechnician','veterinary')).toBe(false);});
 it('veterinarian can edit health records but not animal identity',()=>{expect(canEdit('veterinarian','veterinary')).toBe(true);expect(canEdit('veterinarian','animals')).toBe(false);});
 it('operator cannot edit animal identity',()=>{expect(canEdit('operator','animals')).toBe(false);});
 it('missing INJ is a high-priority data issue',()=>{expect(animalIssues([{...animal,inj:null}]).find(i=>i.title==='Не указан ИНЖ')?.severity).toBe('Высокий');});
 it('missing parents are reported without inventing values',()=>{expect(animalIssues([animal]).some(i=>i.title==='Не заполнено происхождение')).toBe(true);expect(animal.mother_id).toBe(null);});
 it('future birth dates are rejected',()=>{expect(animalSchema.safeParse({...animal,birth_date:'2999-01-01',mother_id:'',father_id:''}).success).toBe(false);});
 it('converts Russian Excel dates exactly',()=>{expect(excelDate('28.11.2026')).toBe('2026-11-28');expect(excelDate(46354)).toBe('2026-11-28');});
});
