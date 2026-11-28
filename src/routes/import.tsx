import {createFileRoute} from '@tanstack/react-router';
import {ImportPage} from '@/components/herdly/import-page';
export const Route=createFileRoute('/import')({
 
 head:()=>({meta:[{title:'Импорт Excel — Herdly'},{name:'description',content:'Проверка, сопоставление и импорт реестра животных.'},{property:'og:title',content:'Импорт Excel — Herdly'},{property:'og:description',content:'Проверка, сопоставление и импорт реестра животных.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:()=><ImportPage/>,
});
