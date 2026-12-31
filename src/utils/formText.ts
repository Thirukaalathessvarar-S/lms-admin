// everything typed or picked in a form as one text , to see if something changed
export function formText(form:HTMLFormElement | null){
    if(!form){
        return '';
    }
    return Array.from(new FormData(form)).map(([name , value])=>`${name}=${typeof value==='string' ? value : value.name}`).join('&');
}
