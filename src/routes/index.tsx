import {createFileRoute} from '@tanstack/react-router';
import {Dashboard} from '@/components/herdly/dashboard';
export const Route=createFileRoute('/')({
 
 head:()=>({meta:[{title:'Обзор хозяйства — Herdly'},{name:'description',content:'Показатели стада, надои и события молочного хозяйства.'},{property:'og:title',content:'Обзор хозяйства — Herdly'},{property:'og:description',content:'Показатели стада, надои и события молочного хозяйства.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:()=><Dashboard/>,
});
