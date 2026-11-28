import {createFileRoute} from '@tanstack/react-router';
import {Users} from '@/components/herdly/other-pages';
export const Route=createFileRoute('/users')({
 
 head:()=>({meta:[{title:'Пользователи — Herdly'},{name:'description',content:'Пользователи и управление молочным хозяйством в Herdly.'},{property:'og:title',content:'Пользователи — Herdly'},{property:'og:description',content:'Пользователи и управление молочным хозяйством в Herdly.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:()=><Users/>,
});
