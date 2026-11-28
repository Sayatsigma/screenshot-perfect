import {createFileRoute} from '@tanstack/react-router';
import {Settings} from '@/components/herdly/other-pages';
export const Route=createFileRoute('/settings')({
 
 head:()=>({meta:[{title:'Настройки — Herdly'},{name:'description',content:'Настройки и управление молочным хозяйством в Herdly.'},{property:'og:title',content:'Настройки — Herdly'},{property:'og:description',content:'Настройки и управление молочным хозяйством в Herdly.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:()=><Settings/>,
});
