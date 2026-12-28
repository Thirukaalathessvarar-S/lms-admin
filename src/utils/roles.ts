import type {Role} from '../interfaces/types.ts'

const roleRank = ['student' , 'teacher' , 'admin' , 'super_admin'];

// the backend lets a higher role do what a lower one can , the menu follows the same order
export function hasRole(role:Role | undefined , minimum:Role){
    if(!role){
        return false;
    }
    return roleRank.indexOf(role) >= roleRank.indexOf(minimum);
}

export function roleLabel(role:Role | undefined){
    if(role==='super_admin'){
        return 'Super admin';
    }
    if(role==='admin'){
        return 'Admin';
    }
    if(role==='teacher'){
        return 'Teacher';
    }
    return 'Student';
}
