import {createFileRoute} from '@tanstack/react-router';
import {Registry} from '@/components/herdly/registry';
export const Route=createFileRoute('/passports')({
 
 head:()=>({meta:[{title:'Паспорта животных — Herdly'},{name:'description',content:'Единые цифровые паспорта и история каждого животного.'},{property:'og:title',content:'Паспорта животных — Herdly'},{property:'og:description',content:'Единые цифровые паспорта и история каждого животного.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:()=><Registry passports/>,
});
