import {createFileRoute} from '@tanstack/react-router';
import {Registry} from '@/components/herdly/registry';
export const Route=createFileRoute('/disposals')({
 
 head:()=>({meta:[{title:'Выбытие — Herdly'},{name:'description',content:'Архив животных с сохранением полной истории.'},{property:'og:title',content:'Выбытие — Herdly'},{property:'og:description',content:'Архив животных с сохранением полной истории.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:()=><Registry disposals/>,
});
