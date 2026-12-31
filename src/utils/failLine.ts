// the line beside a button whose save failed : what is not done , why , and the way on
export function failLine(what:string , err:unknown , label:string){
    if(err==='nothing was changed yet'){
        return 'Nothing is changed yet, so there is nothing to save.';
    }
    const reason = typeof err==='string' && !err.startsWith('could not') ? ` ${err.charAt(0).toUpperCase()}${err.slice(1)}.` : '';
    return `${what}.${reason} Press ${label} to try again.`;
}
