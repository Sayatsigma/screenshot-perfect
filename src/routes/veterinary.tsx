import {createFileRoute} from '@tanstack/react-router';
import {ModulePage} from '@/components/herdly/module-page';
export const Route=createFileRoute('/veterinary')({
 
 head:()=>({meta:[{title:'Ветеринария — Herdly'},{name:'description',content:'Ветеринария: записи и события молочного хозяйства Herdly.'},{property:'og:title',content:'Ветеринария — Herdly'},{property:'og:description',content:'Ветеринария: записи и события молочного хозяйства Herdly.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:()=><ModulePage kind="veterinary"/>,
});
