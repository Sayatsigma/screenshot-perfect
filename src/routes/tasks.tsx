import {createFileRoute} from '@tanstack/react-router';
import {ModulePage} from '@/components/herdly/module-page';
export const Route=createFileRoute('/tasks')({
 
 head:()=>({meta:[{title:'Задачи — Herdly'},{name:'description',content:'Задачи: записи и события молочного хозяйства Herdly.'},{property:'og:title',content:'Задачи — Herdly'},{property:'og:description',content:'Задачи: записи и события молочного хозяйства Herdly.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:()=><ModulePage kind="tasks"/>,
});
