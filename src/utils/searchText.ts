// case , spaces , # and dashes never matter
function pack(text:string){
    return text.toLowerCase().replace(/[\s#-]+/g , '');
}

// true when the fields hold what was typed , as one piece or word by word
export function matchesSearch(search:string , fields:string[]){
    const text = fields.map(pack).join('|');
    const words = search.split(/\s+/).map(pack);
    return text.includes(pack(search)) || words.every((word)=>text.includes(word));
}
