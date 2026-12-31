import type {Lesson} from '../interfaces/types.ts'

export function formatDate(value:string | null){
    if(!value){
        return '-';
    }
    return glue(new Date(value).toLocaleDateString('en-in' , {year:'numeric' , month:'short' , day:'numeric'}));
}

// a number stays on one line with its unit
export function glue(text:string){
    return text.replaceAll(' ' , '\u00a0');
}

// 25 Dec 2026 , and 25 Dec 2026, 6:13 pm with the time
export function formatDay(value:string , hasTime?:boolean){
    return hasTime ? formatDateTime(value) : formatDate(value);
}

export function formatDateTime(value:string | null){
    if(!value){
        return '-';
    }
    return `${formatDate(value)}, ${glue(new Date(value).toLocaleTimeString('en-in' , {hour:'numeric' , minute:'2-digit'}))}`;
}

// 12 min ago , 3 days ago
export function timeAgo(value:string){
    const minutes = Math.floor((Date.now() - new Date(value).getTime()) / 60000);
    if(minutes < 1){
        return 'Just now';
    }
    if(minutes < 60){
        return `${minutes} min ago`;
    }
    const hours = Math.floor(minutes / 60);
    if(hours < 24){
        return `${countWord(hours , 'hour')} ago`;
    }
    const days = Math.floor(hours / 24);
    return days < 30 ? `${countWord(days , 'day')} ago` : `${countWord(Math.floor(days / 30) , 'month')} ago`;
}

export function formatPrice(price:number){
    return price===0 ? 'Free' : `₹${price.toLocaleString('en-in' , {minimumFractionDigits:price % 1===0 ? 0 : 2 , maximumFractionDigits:2})}`;
}

// 5400 -> 1 h 30 min
export function formatLength(seconds:number | null){
    if(!seconds){
        return '-';
    }
    const minutes = Math.max(1 , Math.round(seconds / 60));
    const hours = Math.floor(minutes / 60);
    if(hours===0){
        return glue(`${minutes} min`);
    }
    return glue(minutes % 60===0 ? `${hours} h` : `${hours} h ${minutes % 60} min`);
}

// 5340 -> 1 h 29 min left , the seconds show only in the last minute
export function formatLeft(seconds:number){
    if(seconds < 60){
        return glue(`${seconds} s left`);
    }
    const minutes = Math.ceil(seconds / 60);
    const hours = Math.floor(minutes / 60);
    if(hours===0){
        return glue(`${minutes} min left`);
    }
    if(hours >= 48){
        return glue(`${Math.floor(hours / 24)} days left`);
    }
    return glue(minutes % 60===0 || hours >= 24 ? `${hours} h left` : `${hours} h ${minutes % 60} min left`);
}

// 75 -> 1:15 , for a clock
export function formatClock(seconds:number){
    const whole = Math.max(0 , Math.floor(seconds));
    const hours = Math.floor(whole / 3600);
    const minutes = Math.floor(whole / 60) % 60;
    const rest = String(whole % 60).padStart(2 , '0');
    return hours > 0 ? `${hours}:${String(minutes).padStart(2 , '0')}:${rest}` : `${minutes}:${rest}`;
}

export function countWord(count:number , word:string){
    return `${count}\u00a0${word}${count===1 ? '' : word.endsWith('z') ? 'zes' : /(ch|s)$/.test(word) ? 'es' : 's'}`;
}

export function levelWord(level:string){
    return level.charAt(0).toUpperCase() + level.slice(1);
}

// a date inside a backend message comes as an iso time , shown here as a local one
export function readableDates(message:string){
    return message.replace(/\d{4}-\d{2}-\d{2}T[\d:.]+Z/g , (value)=>formatDateTime(value));
}

// the time from now to a date
export function timeLeft(date:string | null | undefined){
    return formatLeft(Math.floor((new Date(date ?? 0).getTime() - Date.now()) / 1000));
}

export function isPast(date:string | null | undefined){
    return !!date && new Date(date).getTime() <= Date.now();
}

// when a live class is over
export function classEnd(lesson:Lesson){
    return new Date(new Date(lesson.startsAt ?? 0).getTime() + (lesson.durationMinutes ?? 0) * 60 * 1000).toISOString();
}

// the lists of work know only the student id
export function studentName(names:{[studentId:string]:string} , id:string){
    return names[id] ?? `Student ${id.slice(0 , 8)}`;
}

// 5400 -> 1 h 30 min , from ten hours on only the hours
export function formatWatched(seconds:number){
    return seconds >= 36000 ? glue(`${Math.floor(seconds / 3600)} h`) : seconds < 60 ? glue('0 min') : formatLength(seconds);
}
