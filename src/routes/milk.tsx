import {createFileRoute} from '@tanstack/react-router';
import {ModulePage} from '@/components/herdly/module-page';
export const Route=createFileRoute('/milk')({
 
 head:()=>({meta:[{title:'Молочная продуктивность — Herdly'},{name:'description',content:'Молочная продуктивность: записи и события молочного хозяйства Herdly.'},{property:'og:title',content:'Молочная продуктивность — Herdly'},{property:'og:description',content:'Молочная продуктивность: записи и события молочного хозяйства Herdly.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:()=><ModulePage kind="milk"/>,
});
