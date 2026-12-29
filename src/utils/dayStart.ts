// midnight of a picked day in local time , moved on by some days
export function dayStart(value:string , daysAfter:number){
    const day = new Date(value);
    day.setHours(0 , 0 , 0 , 0);
    day.setDate(day.getDate() + daysAfter);
    return day.toISOString();
}
