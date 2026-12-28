import type {QuestionType , QuestionSettings} from '../interfaces/types.ts'

// the editor writes list settings as plain lines , these turn them into the api's shape and back

function lines(text:string){
    return text.split('\n').map((line)=>line.trim()).filter((line)=>line!=='');
}

// one blank per line , the accepted answers of a blank split by |
export function blanksFromText(text:string){
    return lines(text).map((line)=>line.split('|').map((answer)=>answer.trim()).filter((answer)=>answer!==''));
}

// one pair per line , left = right
export function pairsFromText(text:string){
    return lines(text).map((line)=>{
        const [left , ...right] = line.split('=');
        return {left:(left ?? '').trim() , right:right.join('=').trim()};
    });
}

export function itemsFromText(text:string){
    return lines(text);
}

export function settingsToText(type:QuestionType , settings:QuestionSettings){
    if(type==='fill_blank'){
        return (settings.blanks ?? []).map((answers)=>answers.join(' | ')).join('\n');
    }
    if(type==='matching'){
        return (settings.pairs ?? []).map((pair)=>`${pair.left} = ${pair.right}`).join('\n');
    }
    if(type==='ordering'){
        return (settings.items ?? []).join('\n');
    }
    return '';
}
