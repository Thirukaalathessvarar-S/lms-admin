import type {Lesson} from '../interfaces/types.ts'

export function formatDate(value:string | null){
    if(!value){
        return '-';
    }
    return new Date(value).toLocaleDateString('en-in' , {year:'numeric' , month:'short' , day:'numeric'});
}

export function formatDateTime(value:string | null){
    if(!value){
        return '-';
    }
    return new Date(value).toLocaleString('en-in' , {year:'numeric' , month:'short' , day:'numeric' , hour:'2-digit' , minute:'2-digit'});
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
        return `${minutes} min`;
    }
    return minutes % 60===0 ? `${hours} h` : `${hours} h ${minutes % 60} min`;
}

// 122700 -> 34 h , a short form for a big number
export function formatHours(seconds:number){
    const minutes = Math.floor(seconds / 60);
    return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h`;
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
    return `${count} ${word}${count===1 ? '' : word.endsWith('z') ? 'zes' : 's'}`;
}

export function levelWord(level:string){
    return level.charAt(0).toUpperCase() + level.slice(1);
}

// a date inside a backend message comes as an iso time , shown here as a local one
export function readableDates(message:string){
    return message.replace(/\d{4}-\d{2}-\d{2}T[\d:.]+Z/g , (value)=>formatDateTime(value));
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
