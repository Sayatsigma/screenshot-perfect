import {createFileRoute} from '@tanstack/react-router';
import {Reports} from '@/components/herdly/other-pages';
export const Route=createFileRoute('/reports')({
 
 head:()=>({meta:[{title:'Отчёты — Herdly'},{name:'description',content:'Отчёты и управление молочным хозяйством в Herdly.'},{property:'og:title',content:'Отчёты — Herdly'},{property:'og:description',content:'Отчёты и управление молочным хозяйством в Herdly.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:()=><Reports/>,
});
