import {createFileRoute} from '@tanstack/react-router';
import {ModulePage} from '@/components/herdly/module-page';
export const Route=createFileRoute('/movements')({
 
 head:()=>({meta:[{title:'Перемещения — Herdly'},{name:'description',content:'Перемещения: записи и события молочного хозяйства Herdly.'},{property:'og:title',content:'Перемещения — Herdly'},{property:'og:description',content:'Перемещения: записи и события молочного хозяйства Herdly.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:()=><ModulePage kind="movements"/>,
});
