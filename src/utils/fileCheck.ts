import type {FileType} from '../interfaces/types.ts'
import {glue} from './format.ts'

export const MAX_FILE_BYTES = 20 * 1024 * 1024;
export const MAX_COVER_BYTES = 2 * 1024 * 1024;

// the api names a file by its extension , jpeg counts as jpg
export function fileTypeOf(file:File): FileType | null{
    const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
    const type = extension==='jpeg' ? 'jpg' : extension;
    return ['pdf' , 'docx' , 'zip' , 'jpg' , 'png' , 'csv' , 'pptx' , 'xlsx'].includes(type) ? type as FileType : null;
}

// checked before any upload starts , the api checks the same again
export function checkFiles(files:File[] , allowedTypes:FileType[] , maxBytes:number){
    for(const file of files){
        const type = fileTypeOf(file);
        if(!type || !allowedTypes.includes(type)){
            return `${file.name} : allowed types are ${allowedTypes.join(', ')}`;
        }
        if(file.size > maxBytes){
            return `${file.name} is larger than ${Math.round(maxBytes / 1024 / 1024)} MB`;
        }
    }
    return '';
}

export function formatBytes(bytes:number){
    return glue(bytes < 1024 * 1024 ? `${Math.max(1 , Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);
}

// student side
export function acceptOf(types:FileType[]){
    return types.map((type)=>`.${type}`).join(',');
}
