import {createFileRoute} from '@tanstack/react-router';
import {Notifications} from '@/components/herdly/other-pages';
export const Route=createFileRoute('/notifications')({
 
 head:()=>({meta:[{title:'Уведомления — Herdly'},{name:'description',content:'Уведомления и управление молочным хозяйством в Herdly.'},{property:'og:title',content:'Уведомления — Herdly'},{property:'og:description',content:'Уведомления и управление молочным хозяйством в Herdly.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:()=><Notifications/>,
});
