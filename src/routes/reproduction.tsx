import {createFileRoute} from '@tanstack/react-router';
import {ModulePage} from '@/components/herdly/module-page';
export const Route=createFileRoute('/reproduction')({
 
 head:()=>({meta:[{title:'Воспроизводство — Herdly'},{name:'description',content:'Воспроизводство: записи и события молочного хозяйства Herdly.'},{property:'og:title',content:'Воспроизводство — Herdly'},{property:'og:description',content:'Воспроизводство: записи и события молочного хозяйства Herdly.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:()=><ModulePage kind="reproduction"/>,
});
