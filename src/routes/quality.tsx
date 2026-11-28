import {createFileRoute} from '@tanstack/react-router';
import {Quality} from '@/components/herdly/quality';
export const Route=createFileRoute('/quality')({
 
 head:()=>({meta:[{title:'Контроль данных — Herdly'},{name:'description',content:'Проверка заполненности и качества паспортов животных.'},{property:'og:title',content:'Контроль данных — Herdly'},{property:'og:description',content:'Проверка заполненности и качества паспортов животных.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:()=><Quality/>,
});
