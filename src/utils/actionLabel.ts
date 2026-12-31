const LONG_TITLE = 28;

// a button names what it acts on , a long title keeps its first words
export function shortTitle(title:string){
    if(title.length <= LONG_TITLE){
        return title;
    }
    const start = title.slice(0 , LONG_TITLE - 2);
    return `${start.slice(0 , start.lastIndexOf(' ') > 0 ? start.lastIndexOf(' ') : start.length).replace(/[:,.]$/ , '')}…`;
}

// the next step of a course for where the student is
export function courseAction(title:string , percent:number , isDone:boolean , isEmpty?:boolean){
    if(isEmpty){
        return `View ${shortTitle(title)}`;
    }
    const step = isDone || percent >= 100 ? 'Watch again' : percent===0 ? 'Start' : 'Continue';
    return `${step}: ${shortTitle(title)}`;
}
