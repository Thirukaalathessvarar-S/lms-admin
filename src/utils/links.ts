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
