import {createFileRoute} from '@tanstack/react-router';
import {ModulePage} from '@/components/herdly/module-page';
export const Route=createFileRoute('/groups')({
 
 head:()=>({meta:[{title:'Группы и стадо — Herdly'},{name:'description',content:'Группы и стадо: записи и события молочного хозяйства Herdly.'},{property:'og:title',content:'Группы и стадо — Herdly'},{property:'og:description',content:'Группы и стадо: записи и события молочного хозяйства Herdly.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:()=><ModulePage kind="groups"/>,
});
