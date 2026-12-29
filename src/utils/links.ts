import {PUBLIC_URL} from '../constants/brand.ts'

export function loginPath(path:string){
    return `/login?next=${encodeURIComponent(path)}`;
}

// only a path of this site is followed after a login
export function safeNext(next:string | null){
    return next && /^\/(?![/\\])/.test(next) ? next : '/';
}

// the same page on the student site
export function publicLink(path:string){
    return `${PUBLIC_URL}${path}`;
}

export function registerPath(path:string){
    return `/register?next=${encodeURIComponent(path)}`;
}

export function isId(text:string){
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(text);
}
