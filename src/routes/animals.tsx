import {createFileRoute} from '@tanstack/react-router';
import {Registry} from '@/components/herdly/registry';
export const Route=createFileRoute('/animals')({
 validateSearch: (input: Record<string, unknown>): { q?: string } => typeof input["q"] === "string" ? { q: input["q"] } : {},
 head:()=>({meta:[{title:'Реестр животных — Herdly'},{name:'description',content:'Поиск и управление животными, группами и паспортами КРС.'},{property:'og:title',content:'Реестр животных — Herdly'},{property:'og:description',content:'Поиск и управление животными, группами и паспортами КРС.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:()=><Registry/>,
});
