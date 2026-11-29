import {writable} from "svelte/store";
export const apiBase=writable("");
export const initApiBase=()=>{};
export const onUnauthorized=()=>{};
export async function apiFetch(_path:string,_options?:RequestInit){return new Response(JSON.stringify({}),{status:503,headers:{"Content-Type":"application/json"}})}
export async function apiUpload(){throw new Error("Uploads are unavailable in the fixture gallery")}
